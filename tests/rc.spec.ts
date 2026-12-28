import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
test.setTimeout(55000);
test("an offline activity reload offers its own recoverable draft", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await expect(page.locator(".ready")).toBeAttached();
  await page.locator("[data-editor]").click();
  await page.locator("[data-title]").fill("Restore my lesson");
  await page.locator("[data-trial]").click();
  await page.locator(".assignment button").last().click();
  await page.locator(".readings button").click();
  await page.locator(".results > label textarea").fill("keep this note");
  await page.waitForTimeout(900);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".quick")).toContainText("Restore my lesson");
  await page.locator(".quick button").first().click();
  await expect(page.locator(".assignment")).toContainText("2/4");
  await expect(page.locator(".results > label textarea")).toHaveValue(
    "keep this note",
  );
  await expect(page.locator(".readings button")).toContainText("(1)");
});
test("global notebook link cannot silently discard unfinished activity edits", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("[data-editor]").click();
  await page.locator("[data-title]").fill("unsaved draft");
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.locator("nav button").nth(1).click();
  await expect(page.locator("[data-title]")).toHaveValue("unsaved draft");
});
test("a saved set keeps its own report and a fresh set starts without conclusions", async ({
  page,
}) => {
  await page.goto("/#ohm");
  const notes = page.locator(".results > label textarea");
  await page.locator(".readings button").click();
  await notes.fill("Conclusion A");
  await page.locator(".lab-reports summary").click();
  const fields = page.locator(".report-fields textarea");
  await fields.last().fill("Evaluation A");
  await page.locator("[data-new-series]").click();
  await expect(page.locator(".readings button")).toContainText("(0)");
  await expect(notes).toHaveValue("");
  await expect(fields.last()).toHaveValue("");
  await page.locator("nav button").nth(1).click();
  await page.locator(".saved .plain").first().click();
  await expect(notes).toHaveValue("Conclusion A");
  await page.locator(".lab-reports summary").click();
  await expect(fields.last()).toHaveValue("Evaluation A");
});
test("different resistances share axes but never one continuous trace", async ({
  page,
}) => {
  await page.goto("/#ohm");
  for (const resistance of [3, 6]) {
    const field = page.locator("[data-field=resistance] input[type=number]");
    await field.fill(String(resistance));
    await field.press("Enter");
    for (const n of [2, 6]) {
      const voltage = page.locator("[data-field=voltage] input[type=number]");
      await voltage.fill(String(n));
      await voltage.press("Enter");
      await page.locator(".readings button").click();
    }
  }
  await page.locator(".group select").selectOption("all");
  await expect(page.locator(".series-key")).toContainText("3 Ω");
  await expect(page.locator(".series-key")).toContainText("6 Ω");
  await expect(page.locator(".atlas-plot [data-condition]")).toHaveCount(2);
  await page.getByRole("button", { name: "折线图", exact: true }).click();
  await expect(
    page.locator(".atlas-plot [data-condition] polyline"),
  ).toHaveCount(2);
  const svgDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "导出 SVG", exact: true }).click();
  const svg = await readFile(await (await svgDownload).path(), "utf8");
  expect(svg).toContain("3 Ω");
  expect(svg).toContain("6 Ω");
  await page.locator(".lab-reports summary").click();
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "HTML", exact: true }).click();
  const html = await readFile(await (await pending).path(), "utf8");
  expect(html).toContain("3 Ω");
  expect(html).toContain("6 Ω");
  await page.locator(".group select").selectOption("3");
  await expect(page.locator(".series-key")).toHaveCount(0);
});

test("the learner's fit survives the explanation step and notebook restore", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("[data-lesson=lens]").click();
  await page.locator(".lesson textarea").fill("prediction");
  const advance = page.locator(".continue");
  await advance.click();
  const change = async (v: number) => {
    const f = page.locator("input[type=number]");
    await f.fill(String(v));
    await f.press("Enter");
  };
  await change(0.2);
  await advance.click();
  for (const d of [0.2, 0.3, 0.5]) {
    await change(d);
    await page.locator(".readings button").first().click();
  }
  const open = page.getByText("统计与拟合", { exact: true });
  const fit = page.locator("details:has([data-fit]) input[type=checkbox]");
  await open.click();
  await page.getByRole("checkbox", { name: /线性拟合/ }).check();
  await advance.click();
  await expect(fit).toBeChecked();
  await page.locator(".lesson textarea").fill("Explanation from my plot");
  await advance.click();
  await expect(page.locator(".recap")).toBeVisible();
  await page.locator("nav button").nth(1).click();
  await page.locator(".saved .plain").first().click();
  await expect(fit).toBeChecked();
});
