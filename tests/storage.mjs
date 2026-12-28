// Chromium-only origin quota and cache recovery exercise on the production host.
// Only the disposable Playwright context sees the artificial quota.
import { chromium, expect } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";

const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium")
    ? "/usr/bin/chromium"
    : undefined,
});
try {
  const page = await browser.newPage();
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const origin = "http://127.0.0.1:" + (process.env.ATLAS_PORT || 4173);
  const sw = await page.request.get(origin + "/sw.js");
  assert.deepEqual(await sw.body(), readFileSync("dist/sw.js"));
  await page.goto(origin + "/#pressure");
  await page.locator(".ready").waitFor();
  const session = await page.context().newCDPSession(page);
  const quota = (quotaSize) =>
    session.send("Storage.overrideQuotaForOrigin", { origin, quotaSize });
  await quota(1);
  console.log(await session.send("Storage.getUsageAndQuota", { origin }));
  await page.locator("textarea").fill("待恢复 · storage");
  await btn("保存").click();
  await expect(page.locator(".notice")).toContainText("保存失败");
  const pending = page.waitForEvent("download");
  await btn("JSON").click();
  const buffer = readFileSync(await (await pending).path());
  assert.equal(JSON.parse(buffer.toString()).notes, "待恢复 · storage");
  console.log("Quota error reported, unsaved work recovered to JSON");
  await quota(undefined);
  await page.locator("textarea").fill("原始记录");
  await btn("保存").click();
  await expect(page.locator(".notice")).toContainText("已保存");

  await btn("实验记录").click();
  await expect(page.locator(".saved")).toHaveCount(1);
  await page.locator("input[type=file]").setInputFiles({
    name: "recovered.json",
    mimeType: "application/json",
    buffer,
  });
  await expect(page.locator("textarea")).toHaveValue("待恢复 · storage");
  await btn("保存").click();
  await expect(page.locator(".notice")).toContainText("已保存");
  await page.evaluate(() =>
    caches.open("independent-test-cache").then(() => true),
  );
  await btn("设置与帮助").click();
  page.once("dialog", (d) => d.dismiss());
  await btn("清除离线缓存").click();
  await expect(btn("清除离线缓存")).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await btn("清除离线缓存").click();
  await expect(btn("清除离线缓存")).toHaveCount(0);
  assert.deepEqual(await page.evaluate(() => caches.keys()), [
    "independent-test-cache",
  ]);
  await page.reload();
  await page.locator(".ready").waitFor();
  await page.context().setOffline(true);
  await page.reload();
  await btn("实验记录").click();
  await expect(page.locator(".saved")).toHaveCount(2);
  for (const [i, note] of ["待恢复 · storage", "原始记录"].entries()) {
    await page.locator(".saved .plain").nth(i).click();
    await expect(page.locator("textarea")).toHaveValue(note);
    await btn("实验记录").click();
  }
  console.log(
    "Cache cancellation, selective clearing, recaching and both offline saves passed",
  );
} finally {
  await browser.close();
}
