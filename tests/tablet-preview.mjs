// Run on a local production build, optionally setting ATLAS_PORT and WEBKIT_BIN.
import { webkit, devices, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
mkdirSync("artifacts/tablet", { recursive: true });
(async () => {
  const b = await webkit.launch({
    executablePath: process.env.WEBKIT_BIN || webkit.executablePath(),
  });
  try {
    const ctx = await b.newContext({ ...devices["iPad Pro 11"] });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => console.log(e.message));
    page.setDefaultTimeout(14000);
    const base =
      "http://127.0.0.1:" + (Number(process.env.ATLAS_PORT) || 4173) + "/";
    await page.goto(base);
    await page.locator(".ready").waitFor();
    console.log(b.version(), "iPad Pro 11 emulation", page.viewportSize());
    const shot = async (name) => {
      await page.waitForTimeout(150);
      await page.screenshot({
        path: "artifacts/tablet/" + name + ".png",
        scale: "css",
      });
    };
    await shot("home");
    await page.locator("[data-lesson=lens]").tap();
    await page
      .locator("textarea")
      .fill("我预测物体向焦点移动时，实像会向远处移动。");
    await page.locator(".continue").tap();
    const set = async (v) => {
      const f = page.locator("input[type=number]");
      await f.fill("" + v);
      await f.press("Enter");
    };
    await set(0.2);
    await page.locator(".continue").tap();
    for (const v of [0.2, 0.3, 0.5]) {
      await set(v);
      await page.locator(".readings button").first().tap();
      const measured = await page.locator("[data-reading=image]").innerText();
      expect(Number(measured)).toBeCloseTo(1 / (10 - 1 / v), 6);
      console.log(v, measured);
    }
    await page.setViewportSize(devices["iPad Pro 11 landscape"].viewport);
    await page.locator(".lesson").scrollIntoViewIfNeeded();
    await shot("bench");
    await page.locator(".continue").tap();
    await expect(page.locator(".review")).toContainText("0.125");
    await page
      .locator("textarea")
      .fill(
        "物距从 0.30 m 降到 0.20 m 时，像距从 0.15 m 升到 0.20 m，与预测一致。",
      );
    await page.locator(".continue").tap();
    await page.locator(".recap").waitFor();
    await page.close();
    await ctx.setOffline(true);
    const off = await ctx.newPage();
    await off.goto(base);
    await off.locator("nav button").nth(1).tap();
    await off.locator(".saved .plain").first().tap();
    await expect(off.locator(".recap")).toContainText("与预测一致");
    await off.locator(".atlas-plot").tap();
    await expect(off.locator(".chart-position")).toContainText("m");
    await off.screenshot({
      path: "artifacts/tablet/offline.png",
      scale: "css",
    });
    console.log(
      "Offline reopened, recovered lesson & selected point",
      await off.locator(".chart-position").innerText(),
    );
  } finally {
    await b.close();
  }
})();
