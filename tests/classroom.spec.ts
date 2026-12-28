import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
test.use({ hasTouch: true, viewport: { width: 1180, height: 820 } });
async function fit(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
}
async function open(page: Page) {
  await page.goto("/");
  await expect(page.locator(".ready")).toHaveCount(1, { timeout: 12000 });
  await page.locator("[data-classroom]").tap();
  await expect(page.locator(".room-table")).toBeVisible();
  await fit(page);
}
async function get(page: Page, selector: string) {
  const dl = page.waitForEvent("download");
  await page.locator(selector).tap();
  return readFile(await (await dl).path(), "utf8");
}
async function collect(page: Page, x: string, values: number[]) {
  await page.locator("[data-collect]").tap();
  const field = page.locator("[data-field=" + x + "] input[type=number]");
  let count = 0;
  for (const n of values) {
    await field.fill(String(n));
    await field.press("Enter");
    await page.locator(".readings button").tap();
    await expect(page.locator("[data-back-table]")).toContainText(
      "(" + ++count + ")",
    );
  }
  await page.locator("[data-back-table]").tap();
  await expect(page.locator("[data-error-bars]")).toHaveCount(1);
}
test("Touch sampling and separate I–V fits → CSV + SVG → offline new tab", async ({
  page,
  context,
}, info) => {
  await open(page);
  await page.locator("[data-answer=prediction]").fill("试比较");
  await collect(page, "voltage", [3, 3, 6, 9]);
  await expect(page.locator('[data-y="0-1"]')).toHaveValue("0.6");
  await expect(page.locator('[data-mean="1"]')).toHaveText("1.20");
  await expect(page.locator("[data-slope]")).toContainText("0.200 (A)/(V)");
  await page.locator("[data-bars]").tap();
  await expect(page.locator("[data-error-bars]")).toHaveCount(0);
  await page.locator("[data-bars]").tap();
  const svg = await get(page, '[aria-label="导出 SVG"]');
  expect(svg).toContain("0.200 (A)/(V)");
  expect(svg).toContain("data-error-bars");
  const csv = await get(page, "[data-class-csv]");
  expect(csv).toContain('"A/V"');
  expect(csv).toContain('"1.2"');
  await page.screenshot({
    path: info.outputPath("series.png"),
    fullPage: true,
  });
  await page.locator("[data-connection=parallel]").tap();
  await collect(page, "voltage", [3, 6, 9]);
  await expect(page.locator("[data-slope]")).toContainText("0.833 (A)/(V)");
  await page.setViewportSize({ width: 820, height: 1180 });
  await fit(page);
  await page.close();
  await context.setOffline(true);
  const offline = await context.newPage();
  expect((await offline.goto("/#classroom/series"))?.fromServiceWorker()).toBe(
    true,
  );
  await expect(offline.locator("[data-answer=prediction]")).toHaveValue(
    "试比较",
  );
  await expect(offline.locator("[data-slope]")).toContainText("0.200");
  await offline.locator("[data-connection=parallel]").tap();
  await expect(offline.locator("[data-slope]")).toContainText("0.833");
  await offline.locator("[data-open-lens]").tap();
  await collect(offline, "object", [0.2, 0.3, 0.5]);
  await expect(offline.locator("[data-slope]")).toContainText("-1.00");
  await expect(offline.locator("[data-slope]")).toContainText("10.0 m⁻¹");
  expect(await get(offline, "[data-class-csv]")).toContain("凸透镜");
});
test("Hand inputs, flag, precision, axis selection and raw export on phone", async ({
  page,
}, info) => {
  await open(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.locator("[data-open-manual]").tap();
  await fit(page);
  for (const [i, label] of ["时间", "s", "位移", "m"].entries())
    await page.locator('[data-variable="' + i + '"]').fill(label);
  await page.locator("[data-resolution]").fill("0.1");
  await page.locator("[data-resolution]").press("Enter");
  for (const [i, x] of [1, 2, 3].entries()) {
    await page.locator('[data-x="' + i + '"]').fill(String(x));
    await page.locator('[data-y="' + i + '-0"]').fill(String(2 * x - 1));
    await page.locator('[data-y="' + i + '-1"]').fill(String(2 * x + 1));
  }
  await page.locator('[data-y="0-2"]').fill("99");
  await page.locator('[data-flag="0-2"]').tap();
  await page.locator("[data-digits]").selectOption("4");
  await expect(page.locator('[data-mean="0"]')).toHaveText("2.000");
  await expect(page.locator("[data-slope]")).toContainText("2.000 (m)/(s)");
  await fit(page);
  await page.screenshot({ path: info.outputPath("phone.png"), fullPage: true });
  await page.locator("[aria-label=横轴]").selectOption("mean");
  await expect(page.locator("[data-slope]")).toContainText("0.5000 (s)/(m)");
  await page.reload();
  await expect(page.locator('[data-flag="0-2"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator("[data-resolution]")).toHaveValue("0.1");
  expect(await get(page, "[data-class-csv]")).toContain('"99","1"');
});
test("Teacher locks, separate print files, clean JSON and offline student assignment", async ({
  page,
  context,
}, info) => {
  await open(page);
  await page.locator("[data-room-teacher]").tap();
  const secret = "KEPT-PRIVATE-9182";
  await expect(page.locator("[data-teacher-answer]")).toHaveCount(0);
  await page.locator("[data-teacher-title]").fill("课堂探究");
  await page.locator("[data-teacher-initial=r1]").fill("7");
  await page.locator("[data-teacher-lock=r1]").check();
  await page.locator("[data-teacher-reveal]").tap();
  await expect(page.locator("[data-teacher-answer]")).toHaveValue("");
  await page.locator("[data-teacher-answer]").fill(secret);
  await page.locator("[data-teacher-reveal]").tap();
  await fit(page);
  await page.screenshot({ path: info.outputPath("sheet.png"), fullPage: true });
  const student = await get(page, "[data-teacher-export=student]");
  const teacher = await get(page, "[data-teacher-export=teacher]");
  const json = await get(page, "[data-teacher-export=json]");
  expect(teacher).toContain(secret);
  for (const raw of [student, json]) {
    expect(raw).toContain("课堂探究");
    expect(raw).not.toContain(secret);
    expect(raw).not.toContain("教师参考结论");
    expect(raw).not.toContain("<script");
  }
  expect(JSON.parse(json).activity.ranges.r1).toBeUndefined();
  await page.locator("[data-teacher-print=student]").tap();
  await expect(
    page.frameLocator("dialog iframe").locator("body"),
  ).toContainText("课堂探究");
  await expect(
    page.frameLocator("dialog iframe").locator("body"),
  ).not.toContainText(secret);
  await page.keyboard.press("Escape");
  await page.locator("[data-teacher-assign]").tap();
  await expect(page.locator("[data-collect]")).toBeVisible();
  await context.setOffline(true);
  const studentPage = await context.newPage();
  await studentPage.goto("/#classroom");
  await studentPage.locator("[data-import-task]").setInputFiles({
    name: "assignment.json",
    mimeType: "application/json",
    buffer: Buffer.from(json),
  });
  await expect(studentPage.locator(".room-card h2").first()).toHaveText(
    "课堂探究",
  );
  await studentPage.locator("[data-collect]").tap();
  await expect(studentPage.locator("[data-bench=series]")).toBeVisible();
  await expect(studentPage.locator("[data-field=r1]")).toHaveCount(0);
  await expect(studentPage.locator(".params dl")).toContainText("7 Ω");
  await studentPage.locator(".readings button").tap();
  await studentPage.locator("[data-back-table]").tap();
  await expect(studentPage.locator('[data-y="0-0"]')).toHaveValue("0.6");
  expect(await get(studentPage, "[data-class-csv]")).not.toContain(secret);
});
test("Copy workbench records without replacing the practice table", async ({
  page,
}) => {
  await page.goto("/#series");
  await page.locator("textarea").first().fill("自由实验保留");
  await page.locator(".readings button").tap();
  await page.locator("[data-send-class]").tap();
  await page.locator("[data-accept-source]").tap();
  await expect(page.locator('[data-x="0"]')).toHaveValue("6");
  await page.goto("/#classroom/series");
  await expect(page.locator('[data-x="0"]')).toHaveValue("");
  await page.locator("[data-open-lens]").tap();
  await collect(page, "object", [0.2, 0.3, 0.5]);
  await page.locator('[data-flag="0-0"]').tap();
  await page.locator(".atlas-plot").press("ArrowRight");
  await expect(page.locator(".chart-position")).toContainText("#2");
  await page.locator(".brand").tap();
  await page.locator(".quick button").first().tap();
  await expect(page.locator("[data-bench=series]")).toBeVisible();
  await expect(page.locator("textarea").first()).toHaveValue("自由实验保留");
});
test("English phone layout, tablet rotation and rejecting an undefined image", async ({
  page,
}) => {
  await open(page);
  await page.locator('[aria-label="English / 中文"]').tap();
  for (const width of [320, 375, 428, 620, 700, 820, 900, 1180]) {
    await page.setViewportSize({ width, height: 820 });
    await fit(page);
    expect(
      await page.evaluate(() => {
        const box = (sel: string) =>
          document.querySelector(sel)!.getBoundingClientRect();
        const nav = box("nav button:last-child"),
          room = box(".class-open");
        return (
          nav.right <= room.left ||
          nav.bottom <= room.top ||
          nav.top >= room.bottom
        );
      }),
    ).toBe(true);
  }
  await page.locator("[data-class-picker]").selectOption("lens");
  await page.locator("[data-collect]").tap();
  const field = page.locator("[data-field=object] input[type=number]");
  await field.fill("0.1");
  await field.press("Enter");
  await page.locator(".readings button").tap();
  await expect(page.locator(".notice")).toContainText("no finite reading");
  await expect(page.locator("[data-back-table]")).toContainText("(0)");
  await page.locator("[data-back-table]").tap();
  await page.locator("[data-room-teacher]").tap();
  await page.setViewportSize({ width: 375, height: 812 });
  await fit(page);
});
