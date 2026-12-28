import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
const portrait = { width: 820, height: 1180 },
  landscape = { width: 1180, height: 820 };
test.use({ hasTouch: true, viewport: portrait });
async function open(page: Page, id: string) {
  await page.goto(process.env.ATLAS_TEACHING_URL || "/");
  await expect(page.locator(".ready")).toHaveCount(1, { timeout: 12000 });
  await expect(page.locator("article")).toHaveCount(35);
  await page.locator('[data-lesson="' + id + '"]').tap();
  await expect(page.locator(".lesson")).toHaveAttribute("data-step", "0");
}
async function fit(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
}
for (const { id, x, y, values, readings, prediction, explanation } of [
  {
    id: "series",
    x: "voltage",
    y: "current",
    values: [3, 6, 9],
    readings: [0.6, 1.2, 1.8],
    prediction: "同一电压下，我猜两种接法的电流相同。",
    explanation:
      "6 V 时串联 1.2 A，并联 5 A。并联的等效电阻更小，电流随电压增加得更快。",
  },
  {
    id: "lens",
    x: "object",
    y: "image",
    values: [0.2, 0.3, 0.5],
    readings: [0.2, 0.15, 0.125],
    prediction: "物体向焦点移动时像会远离透镜。",
    explanation: "物距从 0.30 m 减到 0.20 m，像距从 0.15 m 增到 0.20 m。",
  },
  {
    id: "collision",
    x: "restitution",
    y: "loss",
    values: [0.5, 1, 0],
    readings: [0.75, 0, 1],
    prediction: "我猜碰后动能会变，总动量不变。",
    explanation:
      "碰后总动量都为 0。e 从 1 降到 0.5 时动能损失从 0 增至 0.75 J。",
  },
]) {
  test(
    id + " four steps, graph, notebook, offline reopen and JSON recovery",
    async ({ page, context, browserName }) => {
      test.setTimeout(100000);
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await open(page, id);
      const next = page.locator(".continue");
      const step = (n: number) =>
        expect(page.locator(".lesson")).toHaveAttribute("data-step", String(n));
      const hint = page.locator(".lessonHint");
      await next.tap();
      await expect(hint).toContainText("预测");
      await page.locator("textarea").fill(prediction);
      await next.tap();
      await step(1);
      await next.tap();
      await expect(hint).toContainText("初始值");
      const field = page.locator("[data-field=" + x + "] input[type=number]");
      async function set(n: number) {
        await field.fill(String(n));
        await field.press("Enter");
      }
      if (id === "lens") {
        await set(0.1);
        await next.tap();
        await expect(hint).toContainText("焦点外");
      }
      if (id === "series") {
        await set(13);
        await expect(page.locator(".field-error")).toContainText("超出范围");
        await expect(field).toHaveValue("6");
        await page.locator(".field-adjust button").last().tap();
        await expect(field).toHaveValue("6.1");
      }
      await set(values[0]);
      await page.setViewportSize(landscape);
      await fit(page);
      await next.tap();
      await step(2);
      const collect = page.locator(".readings button").first();
      for (const [i, n] of values.entries()) {
        if (i) await set(n);
        if (id === "collision") {
          if (!i) {
            await collect.tap();
            await expect(hint).toContainText("相撞");
          }
          await page.locator(".controls .primary").tap();
          await expect(page.locator("[data-reading=hit]")).toHaveText("1");
          await expect(page.locator("[data-reading=momentum]")).toHaveText("0");
        }
        await expect(page.locator("[data-reading=" + y + "]")).toHaveText(
          String(readings[i]),
        );
        await collect.tap();
        await expect(collect).toContainText("(" + (i + 1) + ")");
        if (i === 0) {
          await collect.tap();
          await expect(hint).toContainText("已记录");
          if (id === "series") {
            await page.locator(".stage .circuits button").last().tap();
            await expect(page.locator("[data-reading=current]")).toHaveText(
              "2.5",
            );
            await page.locator(".stage .circuits button").first().tap();
          }
          await page.locator(".labtop .primary").tap();
          await expect(page.locator(".notice")).toContainText("已保存");
          await page.locator("nav button").nth(1).tap();
          await page.locator(".saved .plain").tap();
          await step(2);
          await expect(collect).toContainText("(1)");
          await page.setViewportSize(portrait);
          await fit(page);
        }
      }
      await page.locator(".lesson-actions button").nth(1).tap();
      await expect(page.locator(".chart-info").first()).toContainText("n = 3");
      await expect(page.getByLabel("横轴", { exact: true })).toHaveValue(
        "p." + x,
      );
      await expect(page.getByLabel("纵轴", { exact: true })).toHaveValue(y);
      await page.locator(".atlas-plot").tap();
      await expect(page.locator(".chart-position")).not.toContainText("轻点");
      if (id === "series") {
        await page.locator(".results .circuits button").last().tap();
        await page.getByLabel("下一个数据点", { exact: true }).tap();
        await expect(page.locator(".chart-position")).toContainText("2.5");
      }
      await next.tap();
      await step(3);
      await expect(page.locator("blockquote")).toContainText(prediction);
      await next.tap();
      await expect(hint).toContainText("解释");
      await page.locator("textarea").fill(explanation);
      await next.tap();
      await step(4);
      await expect(page.locator(".recap")).toContainText(explanation);
      const download = page.waitForEvent("download");
      await page.locator(".labtop button").nth(1).tap();
      const bytes = await readFile(await (await download).path());
      expect(JSON.parse(bytes.toString()).marks).toHaveLength(3);
      await page.close();
      await context.setOffline(true);
      const reopened = await context.newPage();
      await reopened.goto(process.env.ATLAS_TEACHING_URL || "/");
      await reopened.locator("nav button").nth(1).tap();
      await reopened.locator(".saved .plain").first().tap();
      await expect(reopened.locator(".recap")).toContainText(explanation);
      await expect(reopened.locator(".chart-info").first()).toContainText(
        "n = 3",
      );
      await reopened.locator("nav button").nth(1).tap();
      await reopened.locator("input[type=file]").setInputFiles({
        name: "lesson.json",
        mimeType: "application/json",
        buffer: bytes,
      });
      await expect(reopened.locator(".recap")).toContainText(prediction);
      await reopened.setViewportSize({ width: 390, height: 844 });
      await fit(reopened);
      await reopened.locator(".tools button").first().tap();
      await expect(reopened.locator(".recap")).toContainText("Lesson complete");
      await reopened.locator(".trail button").tap();
      await expect(reopened.locator(".lesson")).toHaveCount(0);
      await expect(reopened.locator(".readings button")).toContainText("(3)");
      expect(errors).toEqual([]);
      console.log(browserName, id, "lesson, offline notebook & JSON OK");
    },
  );
}
test("one draft survives a background save, does not add notebook entries", async ({
  page,
}) => {
  await open(page, "lens");
  await page.locator("textarea").fill("草稿中途保存");
  await page.locator(".continue").tap();
  await page.locator(".field-adjust button").last().tap();
  await page.waitForTimeout(750);
  await page.reload();
  await page.locator(".brand").tap();
  await page.locator(".quick button").first().tap();
  await expect(page.locator(".lesson")).toHaveAttribute("data-step", "1");
  await expect(page.locator("input[type=number]")).toHaveValue("0.305");
  await page.locator("nav button").nth(1).tap();
  await expect(page.locator(".saved")).toHaveCount(0);
  page.once("dialog", (d) => d.accept());
  await page.locator(".quick button").last().tap();
  await expect(page.locator(".quick")).toHaveCount(0);
});
test("B02 component drag, undo, keyboard swap, rotation and restoration", async ({
  page,
  browserName,
}) => {
  await page.goto("/#builder");
  const slots = page.locator(".atlas-slot");
  const a = slots.first(),
    b = slots.nth(2);
  await expect(a).toBeVisible();
  const part = (await a.getAttribute("aria-label"))!.split(" · ")[0];
  const vacant = (await b.getAttribute("aria-label"))!.split(" · ")[0];
  expect(part).not.toEqual(vacant);
  if (browserName === "chromium") {
    const session = await page.context().newCDPSession(page);
    const rect = await a.boundingBox(),
      dest = await b.boundingBox();
    const x = rect!.x + rect!.width / 2,
      y = rect!.y + rect!.height / 2;
    const dx = dest!.x + dest!.width / 2 - x;
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    for (let i = 1; i <= 6; i++)
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: x + (dx * i) / 6, y }],
      });
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await session.detach();
  } else await a.dragTo(b);
  await expect(b).toHaveAttribute("aria-label", new RegExp(part));
  await page.getByRole("button", { name: "撤回", exact: true }).tap();
  await expect(b).toHaveAttribute("aria-label", new RegExp(vacant));
  await a.press("Shift+Enter");
  await b.press("Enter");
  await expect(b).toHaveAttribute("aria-label", new RegExp(part));
  await page.setViewportSize(landscape);
  await fit(page);
  await page.locator(".labtop .primary").tap();
  await expect(page.locator(".notice")).toContainText("已保存");
  await page.locator("nav button").nth(1).tap();
  await page.locator(".saved .plain").tap();
  await expect(b).toHaveAttribute("aria-label", new RegExp(part));
});
test("subject filters lead directly to free mode and a reset preserves earlier readings", async ({
  page,
  context,
  browserName,
}) => {
  await page.goto("/");
  await expect(page.locator(".ready")).toHaveCount(1);
  await context.setOffline(true);
  await page.locator(".welcome button").tap();
  let total = 0;
  for (let i = 1; i <= 6; i++) {
    const topic = page.locator(".chips button").nth(i);
    await topic.tap();
    await expect(topic).toHaveAttribute("aria-pressed", "true");
    const count = await page.locator("article").count();
    expect(count).toBeGreaterThan(0);
    total += count;
  }
  expect(total).toBe(35);
  await page.locator(".chips button").nth(1).tap();
  await page.locator(".tile .pendulum").tap();
  await expect(page.locator(".lesson")).toHaveCount(0);
  const range = page.locator(".field input[type=range]").first();
  const before = await range.inputValue();
  await range.scrollIntoViewIfNeeded();
  const box = (await range.boundingBox())!;
  const x = box.x + box.width * 0.75,
    y = box.y + box.height / 2;
  if (browserName === "chromium") {
    const session = await page.context().newCDPSession(page);
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: x - box.width * 0.4, y }],
    });
    for (let i = 1; i <= 6; i++)
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: x - box.width * 0.4 * (1 - i / 6), y }],
      });
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await session.detach();
  } else await page.touchscreen.tap(x, y);
  await expect(range).not.toHaveValue(before);
  await page.getByLabel("单步", { exact: true }).tap();
  await expect(page.locator(".timer output")).toHaveText("0.050 s");
  await page.locator(".readings button").tap();
  await page.getByLabel("重置", { exact: true }).tap();
  const file = page.waitForEvent("download");
  await page.getByText("JSON", { exact: true }).tap();
  const bytes = await readFile(await (await file).path());
  await page.locator("nav button").nth(1).tap();
  await page.locator("input[type=file]").setInputFiles({
    name: "reset.json",
    mimeType: "application/json",
    buffer: bytes,
  });
  await expect(page.locator(".timer output")).toHaveText("0.000 s");
  await expect(page.locator(".readings button")).toContainText("(1)");
});
