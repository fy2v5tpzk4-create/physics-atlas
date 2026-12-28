import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("A05 frozen chart, table and CSV agree while simulation advances", async ({
  page,
}) => {
  await page.goto("/#pendulum");
  const step = page.getByLabel("单步", { exact: true });
  await step.click();
  await page.getByLabel("暂停更新图表").click();
  await step.click();
  await expect(page.locator("output")).toHaveText("0.100 s");
  const info = page.locator(".chart-info").first();
  await expect(info).toContainText("n = 2");
  await page.getByText("CSV", { exact: true }).waitFor();
  const csv = page.waitForEvent("download");
  await page.getByRole("button", { name: "CSV", exact: true }).click();
  const text = await readFile(await (await csv).path(), "utf8");
  expect(text.trim().split(/\r?\n/)).toHaveLength(3);
  await page.getByLabel("继续更新图表").click();
  await expect(info).toContainText("n = 3");
  await page.getByLabel("暂停更新图表").click();
  await page.getByLabel("重置", { exact: true }).click();
  await expect(info).toContainText("n = 1");
  await expect(info).not.toContainText("已暂停");
});
test("A07 plot settings, guided step and playback speed persist with a save", async ({
  page,
}) => {
  await page.goto("/#lever");
  await page.getByText("实验引导", { exact: true }).click();
  await page.getByText("在工作台逐步操作", { exact: true }).click();
  await page.getByText("→", { exact: true }).click();
  await page.getByLabel("模拟速度").selectOption("0.25");
  for (const value of [0.1, 0.3, 0.5]) {
    const field = page.locator("[data-field=left] input[type=number]");
    await field.fill(String(value));
    await field.press("Enter");
    await page.locator(".readings button").click();
  }
  await page.getByLabel("纵轴", { exact: true }).selectOption("ccw");
  await page.locator(".atlas-chart summary").click();
  await page.locator(".atlas-chart input[type=checkbox]").check();
  await expect(page.locator(".atlas-chart details")).toContainText("-9.81");
  await page.getByText("保存", { exact: true }).click();
  await expect(page.locator(".notice")).toContainText("已保存");
  await page.reload();
  await page.locator("nav button").nth(1).click();
  await page.locator(".saved .plain").click();
  await expect(page.getByLabel("纵轴", { exact: true })).toHaveValue("ccw");
  await expect(page.getByLabel("模拟速度")).toHaveValue("0.25");
  await expect(page.locator(".step")).toContainText("2/4");
  await page.locator(".atlas-chart summary").click();
  await expect(page.locator(".atlas-chart input[type=checkbox]")).toBeChecked();
  await expect(page.locator(".atlas-chart details")).toContainText("-9.81");
  const svg = page.waitForEvent("download");
  await page.getByLabel("导出 SVG").click();
  const raw = await readFile(await (await svg).path(), "utf8");
  expect(raw).toContain("逆时针力矩");
  expect(raw).not.toContain("NaN");
});
test("pressure zoom, keyboard inspection, pan and apparatus expansion", async ({
  browser,
  browserName,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    hasTouch: true,
    viewport: { width: 820, height: 1180 },
  });
  await page.goto("/#pressure");
  const app = page.locator(".apparatus");
  const before = (await app.boundingBox())!.width;
  await page.locator(".magnify").tap();
  expect((await app.boundingBox())!.width).toBeGreaterThan(before);
  await page.getByRole("button", { name: "还原仪器" }).tap();
  for (const value of [0, 1, 2]) {
    const field = page.locator("[data-field=depth] input[type=number]");
    await field.fill(String(value));
    await field.press("Enter");
    await page.locator(".readings button").tap();
  }
  const chart = page.locator(".atlas-plot"),
    info = page.locator(".chart-info").first();
  await chart.press("ArrowRight");
  await chart.press("ArrowRight");
  await expect(info).toContainText("9810");
  const path = chart.locator("g[clip-path] path").first();
  const baseline = await path.getAttribute("d");
  if (browserName === "chromium") {
    await chart.scrollIntoViewIfNeeded();
    const b = (await chart.boundingBox())!;
    const cdp = await page.context().newCDPSession(page);
    const points = (d: number) =>
      [1, -1].map((sign, i) => ({
        x: b.x + b.width / 2 + sign * d,
        y: b.y + b.height / 2,
        id: i,
      }));
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: points(65),
    });
    for (const v of [72, 89, 104, 126])
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: points(v),
      });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await cdp.detach();
  } else
    await page
      .locator(".atlas-chart")
      .getByLabel("放大", { exact: true })
      .tap();
  await expect(info).toContainText("手动视图");
  await expect(path).not.toHaveAttribute("d", baseline!);
  const zoomed = await path.getAttribute("d");
  await chart.press("Shift+ArrowLeft");
  await expect(path).not.toHaveAttribute("d", zoomed!);
  await chart.press("Home");
  await expect(path).toHaveAttribute("d", baseline!);
  await page.close();
});
