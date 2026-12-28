import { ids } from "../src/core/types";
import { test, expect } from "@playwright/test";
test("library, offline first visit and language", async ({
  page,
  context,
  browserName,
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1360, height: 910 });
  await page.goto("/");
  await expect(page.locator(".ready")).toHaveCount(1);
  await page.screenshot({
    path: "artifacts/views/" + browserName + "-home.png",
  });
  await page.getByRole("searchbox").fill("ohm");
  await expect(page.locator("article")).toHaveCount(1);
  await page.locator(".star").click();
  await page.locator("nav button").last().click();
  await expect(page.locator("article")).toHaveCount(1);
  await page.locator(".tools button").first().click();
  await page.locator("nav button").first().click();
  await context.setOffline(true);
  await page.reload();
  await page.locator(".tile .pendulum").click();
  await expect(page.locator("output")).toContainText("0.000");
  await page.screenshot({
    path: "artifacts/views/" + browserName + "-lab.png",
  });
  for (const id of ids) {
    await page.goto("/#" + id);
    await page.reload();
    await expect(page.locator("output")).toContainText("0.000");
    await page.getByLabel("Step", { exact: true }).click();
    await expect(page.locator("output")).toContainText("0.050");
  }
});
for (const [id, metric, value] of [
  ["fall", "acceleration", "9.81"],
  ["spring", "equilibrium", "0.0981"],
  ["pendulum", "angle", "30"],
  ["lever", "net", "0"],
  ["ohm", "current", "2"],
  ["incline", "acceleration", "2.35629"],
  ["collision", "kinetic", "1"],
  ["pressure", "gauge", "9810"],
  ["buoyancy", "buoyancy", "9.81"],
  ["density", "corrected", "2700"],
  ["series", "resistance", "5"],
  ["parallel", "resistance", "1.2"],
  ["reflection", "reflected", "40"],
  ["refraction", "transmitted", "19.4712"],
  ["lens", "image", "0.15"],
]) {
  test(id + " run pause save restore", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/#" + id);
    await expect(page.locator("[data-reading=" + metric + "]")).toHaveText(
      value,
    );
    const btn = (name: string) =>
      page.getByRole("button", { name, exact: true });
    await btn("实验引导").click();
    await expect(page.locator(".guide li")).toHaveCount(4);
    await btn("关闭").click();
    await btn("运行").click();
    await page.waitForTimeout(320);
    await btn("暂停").click();
    const clock = await page.locator("output").innerText();
    expect(parseFloat(clock)).toBeGreaterThan(0);
    await page.waitForTimeout(100);
    await expect(page.locator("output")).toHaveText(clock);
    await btn("运行").click();
    await page.waitForTimeout(200);
    await btn("暂停").click();
    expect(
      parseFloat(await page.locator("output").innerText()),
    ).toBeGreaterThan(parseFloat(clock));
    await btn("重置").click();
    await page.locator("input[type=range]").first().press("ArrowRight");
    await btn("单步").click();
    await page.locator(".readings button").click();
    await page.locator("textarea").fill("test1");
    await btn("保存").click();
    await expect(page.locator(".notice")).toContainText("已保存");
    await btn("实验记录").click();
    await page.locator(".saved .plain").click();
    await expect(page.locator("textarea")).toHaveValue("test1");
    await expect(page.locator("output")).toHaveText("0.050 s");
    await expect(page.locator(".readings button")).toContainText("(1)");
    await page.locator(".tools button").first().click();
    await expect(btn("Run")).toBeVisible();
    await btn("Guided experiment").click();
    await expect(page.locator(".guide")).toContainText("Check by hand");
    await expect(page.locator(".guide")).toContainText("Model assumptions");
    expect(errors).toEqual([]);
  });
}
test("touch layout, switch and export", async ({ browser, browserName }) => {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 820, height: 1180 },
  });
  await page.goto("/");
  await page.locator(".picks button:first-child").waitFor();
  await page.screenshot({
    path: "artifacts/views/" + browserName + "-tablet.png",
  });
  await page.locator(".ohm").tap();
  await page.locator("[role=switch]").tap({ timeout: 3000 });
  await expect(page.locator("[data-reading=current]")).toHaveText("0");
  await page.locator(".readings button").tap();
  for (const name of ["CSV", "JSON"]) {
    const file = page.waitForEvent("download");
    await page.getByText(name, { exact: true }).tap();
    expect((await file).suggestedFilename()).toContain("ohm");
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "artifacts/views/" + browserName + "-phone.png",
  });
  expect(
    await page.evaluate(() => document.body.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.close();
});
test("drag, guide and exact two second free fall plotted", async ({ page }) => {
  await page.goto("/#fall");
  const ball = page.locator("svg [role=slider]").first();
  await ball.waitFor();
  const b = (await ball.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y - 50, { steps: 6 });
  await page.mouse.up();
  expect(Number(await ball.getAttribute("aria-valuenow"))).toBeGreaterThan(30);
  await page.getByText("实验引导", { exact: true }).click();
  await page.getByText("在工作台逐步操作").click();
  await expect(page.locator(".step")).toContainText("1/4");
  await page.getByText("→", { exact: true }).click();
  await expect(page.locator(".step")).toContainText("2/4");
  for (let i = 0; i < 40; i++)
    await page.getByLabel("单步", { exact: true }).click();
  await expect(page.locator("[data-reading=displacement]")).toHaveText("19.62");
  await expect(page.locator(".chart-info").first()).toContainText("n = 41");
  await page.locator(".atlas-chart summary").click();
  await expect(page.locator(".chart-stat")).toContainText("19.62");
});
test("separate I-V fits at 3 and 6 ohms", async ({ page }) => {
  await page.goto("/#ohm");
  const field = page.locator("input[type=number]");
  for (const resistance of [3, 6]) {
    await field.nth(1).fill(String(resistance));
    await field.nth(1).press("Enter");
    for (const v of [2, 4, 6]) {
      await field.first().fill(String(v));
      await field.first().press("Enter");
      await page.locator(".readings button").click();
    }
  }
  const fit = async (text: string) => {
    await page.locator(".atlas-chart summary").click();
    await page.locator(".atlas-chart input[type=checkbox]").check();
    await expect(page.locator(".atlas-chart details")).toContainText(text);
  };
  await fit("0.16667");
  await page.getByLabel("电阻分组").selectOption("3");
  await fit("0.33333");
});
