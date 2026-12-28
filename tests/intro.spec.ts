import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
const portrait = { width: 834, height: 1194 };
const landscape = { width: 1194, height: 834 };
test.use({ hasTouch: true, viewport: portrait });
const url = process.env.ATLAS_INTRO_URL || "/";
async function fit(page: Page, name: string) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
  if (process.env.ATLAS_SHOTS)
    await page.screenshot({ path: "artifacts/checks/" + name + ".png" });
}
async function stored(page: Page) {
  return page.evaluate(async () =>
    Promise.all(
      ["v1", "recovery"].map(
        (suffix) =>
          new Promise<string>((resolve, reject) => {
            const req = indexedDB.open("physics-atlas-" + suffix, 1);
            req.onerror = () => reject();
            req.onsuccess = () => {
              const db = req.result;
              const name = suffix === "v1" ? "labs" : "draft";
              const read = db.transaction(name).objectStore(name).getAll();
              read.onsuccess = () => {
                db.close();
                resolve(JSON.stringify(read.result));
              };
              read.onerror = () => reject();
            };
          }),
      ),
    ),
  );
}
test("First experiment · incorrect meters, offline continuation, real data and reports", async ({
  page: initial,
  context,
}) => {
  test.setTimeout(90000);
  let page = initial;
  const errors: string[] = [];
  function watch(p: Page) {
    p.on("pageerror", (e) => errors.push(e.message));
  }
  watch(page);
  await page.goto(url);
  await expect(page.locator(".ready")).toHaveCount(1, { timeout: 15000 });
  await expect(page.locator("article")).toHaveCount(35);
  await expect(page.locator("[data-lesson]")).toHaveCount(3);
  await fit(page, "home");
  const tap = (selector: string) => page.locator(selector).tap();
  const lead = (k: string) => tap("[data-lead=" + k + "]");
  const meter = async (k: string, n: number) => {
    await tap("[data-slot=" + k + "]");
    await tap('[data-part="' + n + '"]');
  };
  await tap("[data-first]");
  await expect(page).toHaveURL(/#lesson\/series\/first$/);
  await expect(page.locator(".first-predict")).toContainText("拔下灯 1");
  await fit(page, "prediction");
  await tap("[data-prediction=out]");
  await page.locator(".first select").selectOption("9");
  await lead("returnWire");
  await lead("feed");
  await meter("across", 10);
  await expect(page.locator("[data-action=repair]")).toContainText("短路");
  await expect(page.locator("[data-action=record]")).toHaveCount(0);
  await fit(page, "repair");
  await tap("[data-exit]");
  await expect(page.locator("[data-first]")).toContainText("继续实验");
  await page.close();
  await context.setOffline(true);
  page = await context.newPage();
  watch(page);
  await page.goto(url);
  await tap("[data-first]");
  await expect(page.locator("[data-slot=across]")).toHaveAttribute(
    "data-kind",
    "10",
  );
  await expect(page.locator("[data-action=repair]")).toContainText("短路");
  await meter("across", 0);
  await meter("inline", 11);
  await expect(page.locator("[data-action=repair]")).toContainText("内阻极大");
  await expect(page.locator("[data-action=record]")).toHaveCount(0);
  await meter("inline", 10);
  await meter("across", 11);
  await page.setViewportSize(landscape);
  const measure = async (amps: number, volts: number) => {
    await expect(page.locator("[data-value=current]")).toHaveText(amps + " A");
    await expect(page.locator("[data-value=volts]")).toHaveText(volts + " V");
    await tap("[data-action=record]");
  };
  await fit(page, "parallel");
  await measure(0.75, 9);
  await tap(".take-bulb");
  await measure(0.75, 9);
  await lead("join");
  await expect(page.locator("[data-action=repair]")).toContainText("短路");
  await lead("returnWire");
  await lead("feed");
  await fit(page, "series");
  await measure(0.375, 4.5);
  await tap("[data-action=remove]");
  await measure(0, 0);
  await expect(page.locator(".first-records tbody tr")).toHaveCount(4);
  await expect(page.locator("[data-finish]")).toBeDisabled();
  const note = "0.75 A → 0.75 A 和 0.375 A → 0 A。我的解释 <test> & 路径";
  await page.locator("#first-note").fill(note);
  await page.reload();
  await expect(page.locator("#first-note")).toHaveValue(note);
  await tap("[data-finish]");
  await expect(page.locator(".first-own")).toHaveText(note);
  await page.locator(".report-fields textarea").nth(0).fill("我的操作");
  await page.reload();
  await expect(page.locator(".report-fields textarea").nth(0)).toHaveValue(
    "我的操作",
  );
  await fit(page, "report");
  for (const format of ["HTML", "DOCX"]) {
    const download = page.waitForEvent("download");
    await page
      .locator(".report-actions")
      .getByRole("button", { name: format, exact: true })
      .tap();
    const path = await (await download).path();
    const content =
      format === "HTML"
        ? await readFile(path, "utf8")
        : execFileSync("unzip", ["-p", path, "word/document.xml"], {
            encoding: "utf8",
          });
    for (const value of [
      "第一次做实验",
      "熄灭",
      "0.375",
      "4.5",
      "我的解释",
      "我的操作",
      "模拟数据",
      "&lt;test&gt;",
    ])
      expect(content.includes(value), value).toBeTruthy();
    expect(content).not.toContain("<test>");
  }
  await tap(".report-form .report-actions .primary");
  await expect(
    page.frameLocator(".lab-reports iframe").locator("body"),
  ).toContainText(note);
  await page.locator(".lab-reports dialog button").last().tap();
  await tap("[data-exit]");
  await expect(page.locator("[data-first]")).toContainText("查看报告");
  await tap("[data-first]");
  await expect(page.locator(".first-own")).toHaveText(note);
  page.once("dialog", (d) => d.accept());
  await tap("[data-replay]");
  await expect(page.locator(".first-predict")).toBeVisible();
  await tap("[data-prediction=same]");
  await expect(page.locator("[data-lead=feed]")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await expect(page.locator(".first select")).toHaveValue("6");
  expect(errors).toEqual([]);
});
test("First experiment · skipping and replay leave existing draft and notebook untouched", async ({
  page,
}) => {
  await page.goto(url + "#ohm");
  await page.locator(".readings button").first().tap();
  const note = "先前自由实验 · 不能改写";
  await page.locator(".results > label textarea").fill(note);
  await page.locator(".labtop .primary").tap();
  await expect(page.locator(".notice")).toContainText("已保存");
  await page.waitForTimeout(800);
  await page.locator(".brand").tap();
  await expect(page.locator(".quick")).toContainText("欧姆");
  const previous = await stored(page);
  for (const db of previous) expect(db).toContain(note);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.locator("[data-first]").tap();
  await page.locator('[aria-label="English / 中文"]').tap();
  await expect(page.locator(".first-predict")).toContainText("parallel");
  await fit(page, "mobile");
  await page.locator("[data-prediction=unsure]").tap();
  await page.locator("[data-lead=feed]").tap();
  await page.locator("[data-slot=inline]").tap();
  await fit(page, "mobile-wire");
  await expect(page.locator("[data-action=select]")).toContainText(
    "Choose one meter",
  );
  await page.locator('[data-part="10"]').tap();
  await page.locator("[data-skip]").tap();
  await expect(page.locator("#library")).toBeVisible();
  await page.locator("[data-first]").tap();
  await expect(page.locator("[data-slot=inline]")).toHaveAttribute(
    "data-kind",
    "10",
  );
  page.once("dialog", (d) => d.accept());
  await page.locator("[data-replay]").tap();
  await page.locator("[data-exit]").tap();
  expect(await stored(page)).toEqual(previous);
  await page.locator(".quick button").first().tap();
  await expect(page.locator(".results > label textarea")).toHaveValue(note);
  await page.locator("nav button").nth(1).tap();
  await expect(page.locator(".saved")).toHaveCount(1);
  await page.locator(".saved .plain").first().tap();
  await expect(page.locator(".results > label textarea")).toHaveValue(note);
});

test("First experiment · keyboard, normal rewiring, data in report and link back to B03", async ({
  page,
  browser,
  browserName,
}) => {
  test.setTimeout(80000);
  console.log(browserName, browser.version());
  await page.goto(url);
  const press = (selector: string) => page.locator(selector).press("Enter");
  await press("[data-first]");
  await press("[data-prediction=same]");
  await page.locator(".first select").selectOption("3");
  for (const selector of [
    "[data-lead=returnWire]",
    "[data-lead=feed]",
    "[data-slot=inline]",
    '[data-part="10"]',
    "[data-slot=across]",
    '[data-part="11"]',
  ])
    await press(selector);
  const pair = async () => {
    await press("[data-action=record]");
    await press(".take-bulb");
    await press("[data-action=record]");
  };
  await pair();
  for (const code of ["returnWire", "feed", "join"])
    await press("[data-lead=" + code + "]");
  await pair();
  await page.locator("#first-note").fill("我用两次读数比较电流通路。");
  await press("[data-finish]");
  await press(".report-form .primary");
  const rows = page
    .frameLocator(".lab-reports iframe")
    .locator("table")
    .first()
    .locator("tbody tr");
  await expect(rows).toHaveCount(4);
  const data = await rows.evaluateAll((rows) =>
    rows.map((row) =>
      Array.from(row.querySelectorAll("td"), (td) => Number(td.textContent)),
    ),
  );
  expect(data.map((r) => r.slice(2, 4))).toEqual([
    [0.25, 3],
    [0.25, 3],
    [0.125, 1.5],
    [0, 0],
  ]);
  await page.locator(".lab-reports dialog button").last().press("Enter");
  await press("[data-original]");
  await expect(page).toHaveURL(/#lesson\/series$/);
  await expect(page.locator(".lesson")).toHaveAttribute("data-step", "0");
});
