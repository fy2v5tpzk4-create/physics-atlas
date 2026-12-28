import { test, expect, type Page, type Locator } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { measure } from "../src/measurement/noise";
test.use({ hasTouch: true, viewport: { width: 834, height: 1194 } });
test.setTimeout(55000);
async function number(page: Page, key: string, n: number) {
  const f = page.locator('[data-field="' + key + '"] input[type=number]');
  await f.fill(String(n));
  await f.press("Enter");
}
async function download(page: Page, button: Locator) {
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    button.click(),
  ]);
  return readFile(await file.path());
}
async function importSave(page: Page, buffer: Buffer) {
  await page.locator("nav button").nth(1).tap();
  await page
    .locator(".restore input")
    .setInputFiles({ name: "lab.json", mimeType: "application/json", buffer });
  await expect(page.locator(".labtop")).toBeVisible();
}
const exportSave = (p: Page) =>
  download(p, p.locator(".analysisbar").getByText("JSON"));
test("editor JSON, offline trial, locks and notebook restore", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await expect(page.locator(".ready")).toBeAttached();
  await context.setOffline(true);
  await page.locator("[data-editor]").tap();
  await page.locator("[data-title]").fill("有限摆长");
  await page
    .locator("[data-editor-field=length] input[type=number]")
    .nth(2)
    .fill("1.5");
  await page
    .locator("[data-editor-field=angle] input[type=checkbox]")
    .uncheck();
  const buffer = await download(page, page.locator("[data-export-activity]"));
  page.on("dialog", (dialog) => dialog.accept());
  await page.locator(".editor input[type=file]").setInputFiles({
    name: "custom.json",
    mimeType: "application/json",
    buffer,
  });
  await page.locator("[data-trial]").tap();
  await expect(page.locator(".assignment")).toContainText("有限摆长");
  await expect(page.locator("[data-field=angle]")).toHaveCount(0);
  await expect(
    page.locator("[data-field=length] input[type=number]"),
  ).toHaveAttribute("max", "1.5");
  await number(page, "length", 1.2);
  await page.locator(".assignment button").last().tap();
  await page.locator(".readings button").tap();
  await page.locator(".labtop .primary").tap();
  await expect(page.locator(".notice")).toContainText("已保存");
  await page.reload();
  await page.locator("nav button").nth(1).tap();
  await page.locator(".saved .plain").first().tap();
  await expect(page.locator(".assignment")).toContainText("2/4");
  await expect(
    page.locator("[data-field=length] input[type=number]"),
  ).toHaveValue("1.2");
  await expect(page.locator(".readings button")).toContainText("(1)");
});
test("assessment derives score from the plotted data and preserves a student's evaluation", async ({
  page,
}) => {
  await page.goto("/#series");
  await page.locator("[data-assess]").tap();
  const panel = page.locator(".assessment");
  const select = panel.locator("select");
  for (const [i, option] of ["series", "p.voltage", "v2"].entries())
    await select.nth(i).selectOption(option);
  await panel.getByText("核对实验依据").tap();
  await expect(panel).not.toContainText("5 / 5");
  for (const n of [2, 4, 6]) {
    await number(page, "voltage", n);
    await page.locator(".readings button").tap();
  }
  await page.getByLabel("纵轴", { exact: true }).selectOption("v2");
  await expect(panel).toContainText("5 / 5");
  await panel.locator("summary").tap();
  await panel.locator("textarea").fill("检查接触电阻");
  const file = await exportSave(page);
  await importSave(page, file);
  await expect(panel).toContainText("5 / 5");
  await expect(panel.locator("textarea")).toHaveValue("检查接触电阻");
  await page.locator(".records summary").tap();
  await page.locator(".records button").tap();
  await expect(panel).not.toContainText("5 / 5");
});
test("instrument → filtered undo → CSV, portable JSON, HTML preview and real DOCX", async ({
  page,
}) => {
  await page.goto("/#ohm");
  await page.locator(".probe summary").tap();
  await page.getByText("启用模拟仪器", { exact: true }).tap();
  await page.locator(".probe input").last().fill("140");
  await page.getByText("应用设置", { exact: true }).tap();
  for (const n of [3, 3, 4]) {
    await number(page, "resistance", n);
    await page.locator(".readings button").tap();
  }
  const group = page.locator(".group select");
  await group.selectOption({ index: 0 });
  await page.locator(".records summary").tap();
  await page.locator(".records button").tap();
  await group.selectOption("all");
  const reports = page.locator(".lab-reports");
  await reports.locator("summary").tap();
  await page.locator(".report-fields textarea").first().fill("改变电阻并记录");
  await page.locator(".results > label textarea").fill("模型和读数不同");
  const file = await exportSave(page);
  const snapshot = JSON.parse(file.toString());
  expect(snapshot.sampleIds).toEqual([0, 2]);
  expect(snapshot.instrument.seed).toBe(140);
  const observed = measure(snapshot.instrument, snapshot.marks[1].current, 2);
  const csv = await download(
    page,
    page.locator(".analysisbar").getByText("CSV"),
  );
  expect(csv.toString().trim().split("\n").at(-1)?.split(",").at(-1)).toBe(
    String(observed),
  );
  await importSave(page, file);
  expect(
    await download(page, page.locator(".analysisbar").getByText("CSV")),
  ).toEqual(csv);
  await reports.locator("summary").tap();
  await expect(page.locator(".report-fields textarea").first()).toHaveValue(
    "改变电阻并记录",
  );
  const html = (
    await download(
      page,
      reports.getByRole("button", { name: "HTML", exact: true }),
    )
  ).toString();
  expect(html).toContain("改变电阻并记录");
  expect(html).toContain("模型和读数不同");
  expect(html).toContain(String(observed));
  const doc = await download(
    page,
    reports.getByRole("button", { name: "DOCX", exact: true }),
  );
  expect(doc.subarray(0, 2).toString()).toBe("PK");
  expect(doc.includes(Buffer.from("word/document.xml"))).toBe(true);
  await reports.locator(".report-form button").filter({ hasText: "PDF" }).tap();
  const frame = page.frameLocator(".lab-reports iframe");
  await expect(frame.locator("article table").first()).toBeVisible();
  await expect(frame.locator("img")).toHaveJSProperty("complete", true);
  await reports.getByLabel("关闭报告", { exact: true }).tap();
  await page.locator("[data-new-series]").tap();
  await expect(page.locator(".readings button")).toContainText("(0)");
});
test("undo in B03 paired parallel view removes the underlying trial", async ({
  page,
}) => {
  await page.goto("/#lesson/series");
  await page.locator("textarea").fill("预测电流变化");
  await page.locator(".continue").tap();
  await number(page, "voltage", 3);
  await page.locator(".continue").tap();
  await page.locator(".readings button").first().tap();
  await page.locator(".stage .circuits button").last().tap();
  await expect(page.locator("[data-reading=current]")).toHaveText("2.5");
  await page.locator(".records summary").tap();
  await page.locator(".records button").tap();
  await expect(page.locator(".readings button").first()).toContainText("(0)");
});
test("cache loss is visible and removable without deleting the notebook", async ({
  page,
}) => {
  await page.goto("/#pendulum");
  await expect(page.locator(".ready")).toBeAttached();
  await page.locator(".labtop .primary").tap();
  await expect(page.locator(".notice")).toContainText("已保存");
  expect(
    await page.evaluate(async () => {
      const cache = await caches.open(
        (await caches.keys()).find((k) => k.startsWith("atlas:"))!,
      );
      return cache.delete(new URL("./NOTICE.txt", location.href).href, {
        ignoreVary: true,
      });
    }),
  ).toBe(true);
  await page.reload();
  await page.locator(".tools button").last().tap();
  await expect(page.getByRole("alert")).toContainText("缓存有缺失");
  await expect(page.locator(".ready")).toHaveCount(0);
  page.on("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "清除离线缓存" }).tap();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.locator("dialog[open]").getByLabel("关闭", { exact: true }).tap();
  await page.locator("nav button").nth(1).tap();
  await expect(page.locator(".saved")).toHaveCount(1);
});
test("free fall quadratic fit, report and pause on a simulated visibility change", async ({
  page,
}) => {
  await page.goto("/#fall");
  const clock = page.locator(".timer output");
  for (let n = 0; n < 5; n++)
    await page.getByRole("button", { name: "单步", exact: true }).tap();
  await page.getByLabel("纵轴", { exact: true }).selectOption("displacement");
  await page.locator(".atlas-chart summary").tap();
  await page.locator(".atlas-chart input[type=checkbox]").check();
  await page.locator("[data-fit]").selectOption("2");
  await expect(page.locator(".atlas-chart details")).toContainText("4.905");
  await expect(page.locator("[data-quadratic]")).toHaveCount(1);
  const file = await exportSave(page);
  await importSave(page, file);
  await expect(page.locator("[data-quadratic]")).toHaveCount(1);
  await page.locator(".lab-reports summary").tap();
  const html = await download(
    page,
    page
      .locator(".lab-reports")
      .getByRole("button", { name: "HTML", exact: true }),
  );
  expect(html.toString()).toContain("4.905");
  await page.locator(".controls .primary").tap();
  await expect(page.locator(".controls .primary")).toContainText("暂停");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: true,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(page.locator(".controls .primary")).toContainText("运行");
  const stable = await clock.innerText();
  await page.waitForTimeout(225);
  await expect(clock).toHaveText(stable);
});
