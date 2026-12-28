import { test, expect, type Locator, type Page } from "@playwright/test";
import { ids } from "../src/core/types";

const portrait = { width: 820, height: 1180 };
const landscape = { width: 1180, height: 820 };
const phone = { width: 390, height: 844 };

// A page can fit the viewport even when the simulation clips a meter
// inside a nested scroll container. Check both forms of overflow.
async function fits(page: Page) {
  await expect(page.locator(".apparatus svg").first()).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const boxes = [
          document.documentElement,
          ...document.querySelectorAll(".stage, .controls"),
        ];
        return boxes.every((el) => el.scrollWidth <= el.clientWidth + 1);
      }),
    )
    .toBe(true);
  const svg = await page.locator(".apparatus svg").first().boundingBox();
  expect(svg!.width).toBeGreaterThan(280);
  expect(svg!.height).toBeGreaterThan(140);
}

async function values(fields: Locator) {
  return fields.evaluateAll((nodes) =>
    nodes.map((el) => (el as HTMLInputElement).value),
  );
}

// Dispatch an actual browser touch stream, including movement outside
// the initial hit area. This exercises pointer capture and SVG transforms.
async function dragByTouch(page: Page, target: Locator, ranges: Locator) {
  await target.scrollIntoViewIfNeeded();
  const origin = await target.evaluate((el) => {
    const box = el.getBoundingClientRect();
    // The centre of a group can be empty (e.g. two separated shapes).
    for (const u of [0.5, 0.25, 0.75, 0.1, 0.9]) {
      for (const v of [0.5, 0.25, 0.75, 0.1, 0.9]) {
        const x = box.left + u * box.width;
        const y = box.top + v * box.height;
        if (el.contains(document.elementFromPoint(x, y))) return { x, y };
      }
    }
    throw new Error(
      "No reachable touch point in " + el.getAttribute("aria-label"),
    );
  });
  const before = await values(ranges);
  const session = await page.context().newCDPSession(page);
  try {
    for (const direction of [1, -1]) {
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [origin],
      });
      for (let i = 1; i <= 5; i++) {
        await session.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [
            {
              x: origin.x + direction * i * 9,
              y: origin.y + direction * i * 7,
            },
          ],
        });
      }
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      if (JSON.stringify(await values(ranges)) !== JSON.stringify(before))
        break;
    }
    await expect.poll(() => values(ranges)).not.toEqual(before);
  } finally {
    await session.detach();
  }
}

for (const id of ids) {
  test(
    id + " touch, keyboard and rotation",
    async ({ browser, browserName, baseURL }) => {
      const context = await browser.newContext({
        baseURL,
        hasTouch: true,
        viewport: portrait,
      });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      try {
        await page.goto("/#" + id);
        await fits(page);
        const ranges = page.locator(".params input[type=range]");
        const range = ranges.first();
        const original = await range.inputValue();
        const key =
          Number(original) >= Number(await range.getAttribute("max"))
            ? "ArrowLeft"
            : "ArrowRight";
        await range.press(key);
        await expect(range).not.toHaveValue(original);
        await expect(range).toBeFocused();
        await range.press(key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft");
        await expect(range).toHaveValue(original);
        const sliders = page.locator(".apparatus g[role=slider]");
        if (browserName === "chromium") {
          await dragByTouch(
            page,
            (await sliders.count()) ? sliders.first() : range,
            ranges,
          );
        }
        const toggle = page.locator(".apparatus [role=switch]").first();
        if (await toggle.count()) {
          const state = await toggle.getAttribute("aria-checked");
          await toggle.tap();
          await expect(toggle).toHaveAttribute(
            "aria-checked",
            String(state !== "true"),
          );
          await toggle.press("Space");
          await expect(toggle).toHaveAttribute("aria-checked", state!);
        }
        const step = page.locator(".controls button").nth(2);
        if (id === "projectile") {
          // At ground level a horizontal release ends immediately. Exercise this
          // reachable dial boundary, then raise the release point before stepping.
          const angle = page.locator("[data-field=angle] input[type=range]");
          await angle.press("Home");
          await expect(page.locator("[data-reading=flightTime]")).toHaveText(
            "0",
          );
          await expect(page.locator(".hint")).toContainText("抛出角度和高度");
          await expect(step).toBeDisabled();
          await expect(page.locator(".controls .primary")).toBeDisabled();
          await page
            .locator("[data-field=height] .field-adjust button")
            .last()
            .tap();
          await expect(step).toBeEnabled();
        }
        await step.tap();
        const timer = page.locator(".timer output");
        await expect(timer).not.toHaveText("0.000 s");
        const time = await timer.innerText();
        const parameters = await values(ranges);
        const output = page.locator("strong[data-reading]");
        const readings = await output.allTextContents();
        expect(readings.some((s) => s !== "—")).toBe(true);
        for (const s of readings)
          expect(
            s === "—" || (s.trim() !== "" && Number.isFinite(Number(s))),
          ).toBe(true);
        await page.setViewportSize(landscape);
        await fits(page);
        await expect(timer).toHaveText(time);
        expect(await values(ranges)).toEqual(parameters);
        await expect(output).toHaveText(readings);
        await page.locator(".readings button").tap();
        await expect(page.locator(".readings button")).toContainText("(1)");
        await page.setViewportSize(phone);
        await fits(page);
        await page.locator(".controls button").first().tap();
        await expect(timer).toHaveText("0.000 s");
        await expect(page.locator(".readings button")).toContainText("(1)");
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    },
  );
}
