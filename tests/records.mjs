// Verify actual exported files, not a second invocation of reportData().
import { chromium, expect } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { ids } from "../src/core/types.ts";
const base = "http://127.0.0.1:" + (process.env.ATLAS_PORT || 4173) + "/";
const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium")
    ? "/usr/bin/chromium"
    : undefined,
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const file = async (name) => {
    const pending = page.waitForEvent("download");
    await page.getByRole("button", { name, exact: true }).click();
    return readFileSync(await (await pending).path(), "utf8");
  };
  assert.deepEqual(
    await (await page.request.get(base + "sw.js")).body(),
    readFileSync("dist/sw.js"),
  );
  await page.goto(base);
  await page.locator(".ready").waitFor();
  await page.context().setOffline(true);
  for (const id of ids) {
    await page.goto(base + "#" + id);
    await page.locator(".probe summary").click();
    await page.getByText("启用模拟仪器", { exact: true }).click();
    const record = page.locator(".readings button");
    await record.click();
    await page.getByRole("button", { name: "单步", exact: true }).click();
    await record.click();
    await expect(page.locator(".chart-info").first()).toContainText(/n = 2\b/);
    // Use time as a deliberately distinct abscissa even on static benches.
    // Two-point fits here check transport and units, not evidence of a law.
    await page.getByLabel("横轴", { exact: true }).selectOption("t");
    await page.locator(".atlas-chart details summary").click();
    await page.locator(".atlas-chart details input[type=checkbox]").check();
    await expect(page.locator("[data-slope]")).toHaveCount(1);
    await page.locator(".records summary").click();
    // The native details toggle runs as a later task. React mounts the
    // rows on that event, after the click itself has already returned.
    await expect(page.locator(".records tbody tr")).toHaveCount(2);
    const ui = await page
      .locator(".records tbody tr")
      .evaluateAll((rows) =>
        rows.map((r) => Array.from(r.cells, (c) => c.textContent)).reverse(),
      );
    const csv = await file("CSV");
    const [header, ...rows] = csv
      .trimStart()
      .replace(/\r?\n$/, "")
      .split(/\r?\n/)
      .map((r) => r.split(","));
    const keys = header.map((h) => h.split(" ")[0]);
    const json = await file("JSON");
    const snapshot = JSON.parse(json);
    assert.deepEqual(snapshot.sampleIds, [0, 1]);
    assert.equal(snapshot.run.id, id);
    assert.equal(rows.length, 2);
    assert.equal(snapshot.view.manualPlot.xKey, "t");
    assert.equal(snapshot.view.manualPlot.fit, true);
    const [a, b] = rows.map((r) => Number(r[keys.indexOf("observed")]));
    const dt = snapshot.marks[1].t - snapshot.marks[0].t;
    assert(dt > 0);
    const slope = (b - a) / dt;
    const actual = Number(
      await page.locator("[data-slope]").getAttribute("data-slope"),
    );
    assert(
      Math.abs(slope - actual) <= Math.max(1, Math.abs(slope)) * 1e-10,
      id + " slope",
    );
    const { noise, resolution } = snapshot.instrument;
    const u = Math.sqrt(noise ** 2 / 3 + resolution ** 2 / 12);
    const svg = await file("导出 SVG");
    assert(
      svg.includes("标准不确定度 ±" + Number(u.toPrecision(4))),
      id + " SVG uncertainty",
    );
    const bars = await page.locator("[data-error-bars]").getAttribute("d");
    assert.equal((bars.match(/V/g) ?? []).length, 2, id + " bars");
    assert(svg.includes(bars), id + " exported error bars");
    await page.locator(".lab-reports summary").click();
    const html = await file("HTML");
    assert(
      html.includes("斜率 " + Number(slope.toPrecision(8)) + " ("),
      id + " report fit",
    );
    const printed = html.match(
      /纵向误差棒表示各纵轴读数的一个标准不确定度，±([0-9.e+-]+)/,
    );
    assert(
      printed && Math.abs(+printed[1] / u - 1) < 1e-10,
      id + " report uncertainty",
    );
    const bands = await page.evaluate((text) => {
      const doc = new DOMParser().parseFromString(text, "text/html");
      return Array.from(doc.querySelectorAll("table"), (table) =>
        Array.from(table.tBodies[0].rows, (r) =>
          Array.from(r.cells, (cell) => cell.textContent).slice(1),
        ),
      );
    }, html);
    const { xKey, yKey } = snapshot.view.manualPlot;
    assert.equal(yKey, "observed");
    const order = [xKey, yKey, ...keys.filter((k) => k !== xKey && k !== yKey)];
    for (const [i, row] of rows.entries()) {
      assert.equal(row.length, keys.length);
      for (const [j, key] of keys.entries()) {
        const value = snapshot.marks[i][key];
        if (key !== "observed")
          assert.equal(
            row[j],
            value === null ? "" : String(value),
            id + " " + key,
          );
        else assert(Number.isFinite(+row[j]) && row[j] !== "");
        const display =
          row[j] === ""
            ? "—"
            : key === "observed"
              ? row[j]
              : String(Number(Number(row[j]).toPrecision(6)));
        assert.equal(ui[i][j], display, id + " " + key);
      }
      assert.deepEqual(
        bands.flatMap((b) => b[i]),
        order.map((key) => row[keys.indexOf(key)] || "—"),
        id,
      );
    }
    assert(html.includes("data:image/png;base64,"));
    await page.locator("nav button").nth(1).click();
    await page.locator(".restore input").setInputFiles({
      name: "lab.json",
      mimeType: "application/json",
      buffer: Buffer.from(json),
    });
    await expect(page.locator('[data-bench="' + id + '"]')).toHaveCount(1);
    assert.equal(
      await file("CSV"),
      csv,
      id + " CSV recomputed from imported JSON",
    );
    assert.equal(
      await page.locator("[data-error-bars]").getAttribute("d"),
      bars,
      id + " restored bars",
    );
    console.log(
      id,
      keys.length,
      "columns checked",
      "readings",
      a,
      b,
      "slope",
      slope,
      "u",
      u,
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    browser.version(),
    ids.length,
    "offline benches, two rows each. UI, CSV, JSON model columns and HTML report matched.",
  );
} finally {
  await browser.close();
}
