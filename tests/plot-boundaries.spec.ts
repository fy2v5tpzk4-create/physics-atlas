import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

async function take(page: Page, key: string, value: number) {
  const field = page.locator('[data-field="' + key + '"] input[type=number]');
  await field.fill(String(value));
  await field.press("Enter");
  await page.locator(".readings button").click();
}

test("D04 omits the focal singularity without renumbering later readings", async ({
  page,
}) => {
  await page.goto("/#lens");
  for (const distance of [0.1, 0.3, 0.5]) await take(page, "object", distance);
  await page.getByLabel("纵轴", { exact: true }).selectOption("image");
  await expect(page.locator(".chart-reader")).toContainText("n = 2 / 3");
  const svg = page.locator(".atlas-plot");
  await svg.press("ArrowRight");
  const point = page.locator(".chart-position");
  await expect(point).toContainText("#2");
  await expect(point).toContainText("Y = 0.15 m");
  await svg.press("ArrowRight");
  await expect(point).toContainText("#3");
  await expect(point).toContainText("Y = 0.125 m");
});

test("B01 seventh resistance falls back to scatter in the plot and report", async ({
  page,
}) => {
  await page.goto("/#ohm");
  for (const r of [2, 3, 4, 5, 6, 7, 8]) await take(page, "resistance", r);
  // Request a line while a single group is selected. Combining all seven
  // forces scatter even when line mode was previously selected.
  await page.getByRole("button", { name: "折线图", exact: true }).click();
  await page.locator(".group select").selectOption("all");
  await expect(
    page.getByRole("button", { name: /折线图|散点图/ }),
  ).toBeDisabled();
  await expect(page.locator(".series-key")).toContainText("超过六组");
  await expect(page.locator(".atlas-plot polyline")).toHaveCount(0);
  await expect(page.locator(".chart-reader")).toContainText("n = 7");
  await page.locator(".lab-reports summary").click();
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "HTML", exact: true }).click();
  const html = await readFile(await (await pending).path(), "utf8");
  expect(html).toContain("超过六组条件");
  expect(html).toContain("7 个有效数据对");
  expect(html).toContain("data:image/png;base64,");
});
