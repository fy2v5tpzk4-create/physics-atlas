// Run with a production server on localhost, outside other test runs.
import { chromium } from "@playwright/test";
import { existsSync } from "node:fs";
const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium")
    ? "/usr/bin/chromium"
    : undefined,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
  });
  await page.goto(
    "http://127.0.0.1:" + (process.env.ATLAS_PORT || 4173) + "/#pendulum",
  );
  await page.getByRole("button", { name: "运行", exact: true }).click();
  await page.waitForTimeout(1000);
  const result = await page.evaluate(async () => {
    const read = () =>
      Number.parseFloat(document.querySelector("output").textContent);
    const frame = () =>
      new Promise((resolve) => requestAnimationFrame(resolve));
    let last = await frame();
    const start = last,
      initial = read(),
      intervals = [];
    while (last - start < 5000) {
      const next = await frame();
      intervals.push(next - last);
      last = next;
    }
    return {
      frameCallbacks: intervals.length,
      wallMs: last - start,
      meanHz: (1000 * intervals.length) / (last - start),
      p95Ms: intervals.sort((a, b) => a - b)[
        Math.floor(intervals.length * 0.95)
      ],
      simulatedSeconds: read() - initial,
    };
  });
  console.log(browser.version(), result);
} finally {
  await browser.close();
}
