import { defineConfig, webkit } from "@playwright/test";
import { existsSync } from "node:fs";
const port = Number(process.env.ATLAS_PORT ?? 4187);
const baseURL = "http://127.0.0.1:" + port;
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: process.env.ALL_BROWSERS ? 3 : 1,
  use: { baseURL },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        launchOptions: {
          executablePath: existsSync("/usr/bin/chromium")
            ? "/usr/bin/chromium"
            : undefined,
        },
      },
    },
    ...(process.env.ALL_BROWSERS
      ? [
          {
            name: "webkit",
            use: {
              browserName: "webkit" as const,
              launchOptions: {
                executablePath:
                  process.env.WEBKIT_BIN || webkit.executablePath(),
              },
            },
          },
          { name: "firefox", use: { browserName: "firefox" as const } },
        ]
      : []),
  ],
  webServer: {
    command:
      "npx vite preview --host 127.0.0.1 --strictPort --bypass-lock --port " +
      port,
    url: baseURL,
    reuseExistingServer: false,
  },
});
