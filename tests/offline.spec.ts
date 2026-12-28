import { ids } from "../src/core/types";
import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

async function setNumber(page: Page, key: string, value: number) {
  const input = page.locator('[data-field="' + key + '"] input[type=number]');
  await input.fill(String(value));
  await input.press("Enter");
}
async function startOffline(page: Page) {
  await page.goto("/");
  await expect(page.locator(".ready")).toHaveCount(1);
  await page.context().setOffline(true);
  await page.reload();
  await expect(page.locator("article")).toHaveCount(ids.length);
}

test("offline JSON replay, reject altered data and keep notes inert", async ({
  page,
}) => {
  await startOffline(page);
  await page.locator(".tile .lens").click();
  await setNumber(page, "object", 0.1);
  await expect(page.locator("[data-reading=image]")).toHaveText("—");
  await page.locator(".readings button").click();
  const note = '<img src=x onerror="alert(1)">🌍';
  await page.locator("textarea").fill(note);
  const pending = page.waitForEvent("download");
  await page.getByText("JSON", { exact: true }).click();
  const bytes = await readFile(await (await pending).path());
  const parsed = JSON.parse(bytes.toString());
  expect(parsed.marks[0].image).toBeNull();
  await page.locator("nav button").nth(1).click();
  const file = page.locator("input[type=file]");
  const upload = (buffer: Buffer) =>
    file.setInputFiles({
      name: "experiment.json",
      mimeType: "application/json",
      buffer,
    });
  parsed.marks[0].image = 123;
  await upload(Buffer.from(JSON.stringify(parsed)));
  await expect(page.getByRole("alert")).toContainText("无法恢复");
  await expect(page.locator(".saved")).toHaveCount(0);
  await upload(bytes);
  await expect(page.locator("textarea")).toHaveValue(note);
  await expect(page.locator(".work img")).toHaveCount(0);
  await expect(page.locator("[data-reading=image]")).toHaveText("—");
  await expect(page.locator(".chart-info").first()).toContainText("n = 1");
  await page.getByText("保存", { exact: true }).click();
  await expect(page.locator(".notice")).toContainText("已保存");
  await page.locator("nav button").nth(1).click();
  await expect(page.locator(".saved")).toHaveCount(1);
  page.once("dialog", (d) => d.dismiss());
  await page.locator(".saved button").last().click();
  await expect(page.locator(".saved")).toHaveCount(1);
  page.once("dialog", (d) => d.accept());
  await page.locator(".saved button").last().click();
  await expect(page.locator(".saved")).toHaveCount(0);
});
test("total internal reflection survives reload and does not yield invented points", async ({
  page,
}) => {
  await startOffline(page);
  await page.locator(".tile .refraction").click();
  await setNumber(page, "n1", 1.5);
  await setNumber(page, "n2", 1);
  await page.locator(".readings button").click();
  await setNumber(page, "angle", 50);
  await page.locator(".readings button").click();
  await expect(page.locator("[data-reading=transmitted]")).toHaveText("—");
  await expect(page.locator("[data-reading=tir]")).toHaveText("1");
  await expect(page.locator(".chart-info").first()).toContainText("n = 1 / 2");
  await page.getByText("保存", { exact: true }).click();
  await expect(page.locator(".notice")).toContainText("已保存");
  await page.reload();
  await page.locator("nav button").nth(1).click();
  await page.locator(".saved button").first().click();
  await expect(page.locator("[data-reading=transmitted]")).toHaveText("—");
  await expect(page.locator(".chart-info").first()).toContainText("n = 1 / 2");
  await page.getByLabel("纵轴", { exact: true }).selectOption("tir");
  await expect(page.locator(".chart-info").first()).toContainText("n = 2");
});
test("offline independent branch switch and open series path", async ({
  page,
}) => {
  await startOffline(page);
  await page.locator(".tile .parallel").click();
  await page.locator("[data-field=closed1] input").uncheck();
  await expect(page.locator("[data-reading=current]")).toHaveText("2");
  await expect(page.locator("[data-reading=i1]")).toHaveText("0");
  await expect(page.locator("[data-reading=v2]")).toHaveText("6");
  await page.locator("[data-field=closed2] input").uncheck();
  await expect(page.locator("[data-reading=resistance]")).toHaveText("—");
  await expect(page.locator("[data-reading=power]")).toHaveText("0");
  await page.locator("nav button").first().click();
  await page.locator(".tile .series").click();
  await page.locator("[data-field=closed] input").uncheck();
  await expect(page.locator("[data-reading=i1]")).toHaveText("0");
  await expect(page.locator("[data-reading=i2]")).toHaveText("0");
  await expect(page.locator("[data-reading=resistance]")).toHaveText("—");
});
test("offline cold tab opens with existing browser cache", async ({
  page,
  context,
}) => {
  await startOffline(page);
  const next = await context.newPage();
  await page.close();
  await next.goto("/?source=class#pressure");
  await expect(next.locator("[data-reading=gauge]")).toHaveText("9810");
  await next.getByRole("button", { name: "实验引导", exact: true }).click();
  await expect(next.locator(".guide")).toContainText("111135");
  await next.locator(".guide").getByLabel("关闭", { exact: true }).click();
  await next.locator(".tools button").first().click();
  await next.getByText("Guided experiment", { exact: true }).click();
  await expect(next.locator(".guide")).toContainText("111135");
});
