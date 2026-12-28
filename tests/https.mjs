// Loopback only. Pin the ephemeral TLS key in this fresh browser process.
// This exercises HTTPS and subpath routing without a sign-in proxy.
import { chromium, expect } from "@playwright/test";
import { createServer } from "node:https";
import { createHash, X509Certificate } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  readFileSync,
  existsSync,
  mkdtempSync,
  rmSync,
  readdirSync,
} from "node:fs";
import { join, extname } from "node:path";
import { tmpdir } from "node:os";
import { once } from "node:events";
import assert from "node:assert/strict";
import { ids } from "../src/core/types.ts";
const dir = process.argv[2] ?? "dist";
const temp = mkdtempSync(join(tmpdir(), "atlas-tls-"));
let server, browser;
try {
  const key = join(temp, "key.pem"),
    crt = join(temp, "cert.pem");
  execFileSync(
    "openssl",
    [
      "req",
      "-new",
      "-x509",
      "-nodes",
      "-newkey",
      "rsa:2048",
      "-days",
      "1",
      "-subj",
      "/CN=127.0.0.1",
      "-addext",
      "subjectAltName=IP:127.0.0.1",
      "-keyout",
      key,
      "-out",
      crt,
    ],
    { stdio: "ignore" },
  );
  const cert = readFileSync(crt);
  const pin = createHash("sha256")
    .update(
      new X509Certificate(cert).publicKey.export({
        type: "spki",
        format: "der",
      }),
    )
    .digest("base64");
  const files = new Map(
    readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile())
      .map((f) => {
        const path = join(f.parentPath, f.name);
        return [path, readFileSync(path)];
      }),
  );
  const scope = "/classroom/";
  const mime = {
    ".html": "text/html;charset=utf-8",
    ".js": "text/javascript",
    ".css": "text/css",
    ".svg": "image/svg+xml",
    ".webmanifest": "application/manifest+json",
    ".woff2": "font/woff2",
    ".txt": "text/plain",
  };
  let corrupt = true,
    replaced = 0;
  server = createServer({ key: readFileSync(key), cert }, (req, res) => {
    const path = new URL(req.url, "https://127.0.0.1").pathname;
    const name = join(dir, path.slice(scope.length) || "index.html");
    if (!path.startsWith(scope) || !files.has(name))
      return res.writeHead(404).end();
    if (corrupt && /\/Editor-[^/]+\.js$/.test(path)) {
      replaced++;
      return res
        .writeHead(200, { "Content-Type": "text/html" })
        .end("<title>Unexpected fallback</title>");
    }
    res
      .writeHead(200, {
        "Content-Type": mime[extname(name)] ?? "application/octet-stream",
        "Cache-Control": "no-store",
      })
      .end(files.get(name));
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const url = "https://127.0.0.1:" + server.address().port + scope;
  browser = await chromium.launch({
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
    args: ["--ignore-certificate-errors-spki-list=" + pin],
  });
  const bad = await browser.newPage();
  await bad.goto(url);
  await expect.poll(() => replaced).toBeGreaterThan(0);
  await expect
    .poll(() =>
      bad.evaluate(
        async () =>
          !(await navigator.serviceWorker.getRegistration()) &&
          !(await caches.keys()).length,
      ),
    )
    .toBe(true);
  await expect(bad.locator(".ready")).toHaveCount(0);
  console.log(
    "Rejected HTTP 200 HTML fallback for the lazy activity module. No active worker or partial cache.",
  );
  await bad.close();
  corrupt = false;
  const context = await browser.newContext({
    hasTouch: true,
    viewport: { width: 834, height: 1194 },
  });
  const page = await context.newPage();
  const errors = [];
  context.on("page", (p) => p.on("pageerror", (e) => errors.push(e.message)));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url);
  await expect(page.locator(".ready")).toBeAttached();
  assert(await page.evaluate(() => isSecureContext));
  await page.locator("[data-lesson=lens]").tap();
  await page
    .locator("textarea")
    .fill("I predict the image moves farther away.");
  await page.locator(".continue").tap();
  for (const n of [0.2, 0.3, 0.5]) {
    const input = page.locator("[data-field=object] input[type=number]");
    await input.fill(String(n));
    await input.press("Enter");
    if (n === 0.2) await page.locator(".continue").tap();
    await expect(page.locator("[data-reading=image]")).toHaveText(
      String(Number((1 / (10 - 1 / n)).toPrecision(6))),
    );
    await page.locator(".readings button").first().tap();
  }
  await page.locator(".continue").tap();
  await page
    .locator(".lesson textarea")
    .fill(
      "At 0.20 m the image is 0.20 m away. At 0.50 m it is only 0.125 m away.",
    );
  await page.locator(".continue").tap();
  await expect(page.locator(".recap")).toBeVisible();
  await page.locator(".brand").tap();
  await page.locator("[data-first]").tap();
  await page.locator("[data-prediction=change]").tap();
  for (const key of ["returnWire", "feed"])
    await page.locator("[data-lead=" + key + "]").tap();
  for (const [socket, part] of [
    ["inline", 10],
    ["across", 11],
  ]) {
    await page.locator("[data-slot=" + socket + "]").tap();
    await page.locator('[data-part="' + part + '"]').tap();
  }
  await expect(page.locator("[data-value=current]")).toHaveText("0.5 A");
  await page.locator("[data-action=record]").tap();
  await page.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  await context.setOffline(true);
  const offline = await context.newPage();
  assert((await offline.goto(url)).fromServiceWorker());
  await offline.locator("[data-first]").tap();
  await expect(offline.locator(".first-records tbody tr")).toHaveCount(1);
  await offline.locator(".take-bulb").tap();
  await expect(offline.locator("[data-value=current]")).toHaveText("0.5 A");
  await offline.locator("[data-action=record]").tap();
  await expect(offline.locator(".first-records tbody tr")).toHaveCount(2);
  console.log(
    "B03 intro with one measurement restored from HTTPS, second measurement taken offline with server stopped.",
  );
  await offline.locator("nav button").nth(1).tap();
  await offline.locator(".saved .plain").first().tap();
  await expect(offline.locator(".recap")).toContainText("0.125 m");
  await expect(offline.locator(".atlas-plot")).toBeVisible();
  console.log(
    "Chromium",
    browser.version(),
    "test-key HTTPS, completed D04 and restored plot and explanation with TLS server stopped",
  );
  for (const id of ids) {
    await offline.goto(url + "#" + id);
    await expect(offline.locator('[data-bench="' + id + '"]')).toHaveCount(1);
    await offline.getByRole("button", { name: "实验引导", exact: true }).tap();
    await expect(offline.locator(".investigation")).toContainText("自变量");
    await offline.getByRole("button", { name: "关闭", exact: true }).tap();
    await offline.locator(".tools button").first().tap();
    await offline
      .getByRole("button", { name: "Guided experiment", exact: true })
      .tap();
    await expect(offline.locator(".investigation")).toContainText(
      "Independent",
    );
    await offline.getByRole("button", { name: "Close", exact: true }).tap();
    await offline.locator(".tools button").first().tap();
    await offline.locator("[data-assess]").tap();
    await expect(offline.locator(".assessment select")).toHaveCount(3);
  }
  assert.deepEqual(errors, []);
  console.log(
    ids.length,
    "offline bilingual investigation cards, assessment plans and workbench routes. No external origin tested.",
  );
} finally {
  await browser?.close();
  if (server?.listening) {
    server.closeAllConnections();
    server.close();
  }
  rmSync(temp, { recursive: true, force: true });
}
