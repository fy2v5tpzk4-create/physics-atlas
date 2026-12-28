// Offline stress check for the full rolling buffer, JSON replay and resuming from storage.
// Start the production build locally. Set ATLAS_BASE to override the origin.
import { chromium, expect } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium")
    ? "/usr/bin/chromium"
    : undefined,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(
    new URL("/#pendulum", process.env.ATLAS_BASE || "http://127.0.0.1:4173")
      .href,
  );
  await page.locator(".ready").waitFor();
  await page.context().setOffline(true);
  await page.getByLabel("采样频率").selectOption("60");
  await page.getByLabel("模拟速度").selectOption("4");
  await page.getByRole("button", { name: "运行", exact: true }).click();
  await page.locator(".atlas-plot").scrollIntoViewIfNeeded();
  const observe = () =>
    page.evaluate(async () => {
      const frame = () =>
        new Promise((resolve) => requestAnimationFrame(resolve));
      let last = await frame();
      const start = last,
        intervals = [];
      while (last - start < 5000) {
        const next = await frame();
        intervals.push(next - last);
        last = next;
      }
      return {
        calls: intervals.length,
        wallMs: last - start,
        hz: (1000 * intervals.length) / (last - start),
        p95: intervals.sort((a, b) => a - b)[
          Math.floor(0.95 * intervals.length)
        ],
        samples: document.querySelector(".chart-info span").textContent,
      };
    });
  console.log(browser.version(), "start", await observe());
  await page.waitForFunction(
    () => parseFloat(document.querySelector("output").innerText) > 203,
    null,
    { timeout: 180000 },
  );
  console.log("rolling", await observe());
  await page.getByRole("button", { name: "暂停", exact: true }).click();
  const getFile = async () => {
    const pending = page.waitForEvent("download");
    await page.getByRole("button", { name: "JSON", exact: true }).click();
    return await (await pending).path();
  };
  const file = await getFile();
  const { run } = JSON.parse(readFileSync(file, "utf8"));
  assert.equal(run.rows.length, 12000);
  assert(run.rows[0].t > 0);
  for (const [i, row] of run.rows.entries()) {
    if (i) assert(Math.abs(row.t - run.rows[i - 1].t - 1 / 60) < 1e-9);
    const energy = 0.5 * 9.81 * (1 - Math.cos(Math.PI / 6));
    assert(Math.abs(row.kinetic + row.potential - energy) < 1e-7);
  }
  console.log(run.ticks, "ticks, retained t", run.rows[0].t, run.rows.at(-1).t);
  await page.getByText("保存", { exact: true }).click();
  await expect(page.locator(".notice")).toContainText("已保存");
  await page.reload();
  const notebook = () => page.locator("nav button").nth(1).click();
  await notebook();
  await page.locator(".saved .plain").click();
  assert.deepEqual(JSON.parse(readFileSync(await getFile(), "utf8")).run, run);
  await notebook();
  await page.locator("input[type=file]").setInputFiles({
    name: "soak.json",
    mimeType: "application/json",
    buffer: readFileSync(file),
  });
  await expect(page.locator(".chart-info").first()).toContainText("12000", {
    timeout: 35000,
  });
  assert.deepEqual(JSON.parse(readFileSync(await getFile(), "utf8")).run, run);
  await page.getByLabel("单步", { exact: true }).click();
  assert(parseFloat(await page.locator("output").innerText()) > run.s.t);
  assert.deepEqual(errors, []);
  console.log(
    "offline IDB, worker replay, continuation, energy bound and cadence passed",
  );
} finally {
  await browser.close();
}
