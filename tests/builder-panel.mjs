// Supplementary offline circuit walkthrough. No imported or injected state.
import { chromium, expect } from "@playwright/test";
import { existsSync } from "node:fs";
const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium")
    ? "/usr/bin/chromium"
    : undefined,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1180, height: 820 },
    hasTouch: true,
  });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(process.env.ATLAS_BASE + "/#builder");
  await page.locator(".ready").waitFor();
  await page.context().setOffline(true);
  const slots = page.locator(".atlas-slot");
  async function place(name, slot) {
    await page.getByRole("button", { name, exact: true }).tap();
    await slots.nth(slot).press("Enter");
  }
  async function check(label, current, warning = "") {
    const alerts = page.locator(".bench [role=alert]");
    if (warning) await expect(alerts).toContainText(warning);
    else await expect(alerts).toHaveCount(0);
    await expect(page.locator("[data-reading=current]")).toHaveText(current);
    console.log(label, current, warning);
  }
  await check("Series", "1.2");
  await place("电阻 R₁", 10);
  await place("电阻 R₂", 11);
  await place("导线", 0);
  await place("导线", 1);
  await check("Parallel", "5");
  await place("电压表", 0);
  await check("Voltage meter ahead of branches", "0", "电压表是否误串联");
  await expect(page.locator("[data-reading=drop]")).toHaveText("6");
  await place("变阻器", 0);
  await place("电阻 R₁", 1);
  await place("电流表", 10);
  await check("Ammeter across two series loads", "0.6", "负载被旁路");
  await expect(page.locator("[data-reading=branch]")).toHaveText("0.6");
  await place("导线", 0);
  await check("Ammeter across supply", "—", "电流表导致电源短路");
  await place("导线", 10);
  await check("Wire short", "—", "电源短路");
  await place("电阻 R₁", 10);
  await place("导线", 1);
  await place("1.5 V 电池", 11);
  await check("Incompatible sources", "—", "电压约束冲突");
  await place("直流电源", 11);
  await check("Nonunique currents", "—", "电流不唯一");
  await place("电阻 R₂", 11);
  await place("电流表", 0);
  await check("Exactly at meter limit", "5");
  const volts = page.locator("[data-field=voltage] input[type=number]");
  await volts.fill("12");
  await volts.press("Enter");
  await check("Overload", "10", "仪表超量程");
  await expect(page.locator("[data-reading=branch]")).toHaveText("—");
  await place("闭合开关", 0);
  await slots.nth(0).press("Enter");
  await check("Open switch", "0", "开路");
  await place("电阻 R₁", 6);
  await check("Isolated element", "—", "悬空端子");
  await place("擦除", 6);
  await place("导线", 0);
  await check("Corrected circuit", "10");
  expect(errors).toEqual([]);
  console.log("Offline Chromium circuit walkthrough OK", browser.version());
} finally {
  await browser.close();
}
