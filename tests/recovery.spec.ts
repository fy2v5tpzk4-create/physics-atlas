import { test, expect } from "@playwright/test";
test.setTimeout(90000);
test("Two offline labs keep separate drafts and simultaneous resumes fork on write", async ({
  page,
  context,
}) => {
  await page.goto("/#fall");
  await page.locator(".ready").waitFor();
  const other = await context.newPage();
  await context.setOffline(true);
  await other.goto("/#ohm");
  const note = ".results > label textarea";
  await Promise.all([
    page.locator(note).fill("Fall-tab"),
    other.locator(note).fill("Ohm-tab"),
  ]);
  await Promise.all([
    page.locator(".brand").click(),
    other.locator(".brand").click(),
  ]);
  const view = await context.newPage();
  await view.goto("/");
  await expect(view.locator(".quick")).toHaveCount(2);
  await page.reload();
  for (const tab of [view, page]) {
    await tab
      .locator(".quick")
      .filter({ hasText: "自由落体" })
      .locator("button")
      .first()
      .click();
    await expect(tab.locator(note)).toHaveValue("Fall-tab");
  }
  await Promise.all([
    page.locator(note).fill("Version A"),
    view.locator(note).fill("Version B"),
  ]);
  await Promise.all([
    page.locator(".brand").click(),
    view.locator(".brand").click(),
  ]);
  await other.reload();
  await expect(other.locator(".quick")).toHaveCount(3);
  const notes = [];
  for (let i = 0; i < 3; i++) {
    await other.locator(".quick").nth(i).locator("button").first().click();
    notes.push(await other.locator(note).inputValue());
    await other.locator(".brand").click();
  }
  expect(notes.sort()).toEqual(["Ohm-tab", "Version A", "Version B"]);
  const first = other
    .locator(".quick")
    .filter({ hasText: "欧姆" })
    .locator("button");
  other.once("dialog", (d) => d.accept());
  await first.last().click();
  await expect(other.locator(".quick")).toHaveCount(2);
  await other.reload();
  await expect(other.locator(".quick")).toHaveCount(2);
});
test("Stale task, student and tutorial tabs retain newer local work", async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  for (const [path, selector] of [
    ["classroom/teacher/series", "[data-teacher-title]"],
    ["classroom/series", "[data-answer=prediction]"],
  ]) {
    for (const tab of [page, other]) {
      await tab.goto("/#" + path);
      await tab.locator(selector).waitFor();
    }
    await page.locator(selector).fill("Class A");
    await other.locator(selector).fill("Class B");
    await expect(
      other.getByRole("alert").filter({ hasText: "另一标签页" }),
    ).toBeVisible();
    await other.reload();
    await expect(other.locator(selector)).toHaveValue("Class A");
  }
  for (const tab of [page, other]) {
    await tab.goto("/");
    await tab.locator("[data-first]").click();
    await tab.locator("[data-prediction=out]").waitFor();
  }
  await page.locator("[data-prediction=out]").click();
  await page.locator("[data-lead=feed]").click();
  await other.locator("[data-prediction=change]").click();
  await expect(
    other.getByRole("alert").filter({ hasText: "另一标签页" }),
  ).toBeVisible();
  await other.reload();
  await expect(other.locator("[data-lead=feed]")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
