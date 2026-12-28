// Startup only. Pass the extracted offline archive directory.
// The ephemeral static host is shut down before a fresh tab opens.
import { chromium, expect } from "@playwright/test";
import { ids } from "../src/core/types.ts";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { existsSync, readFileSync, mkdtempSync, rmSync } from "node:fs";
import { once } from "node:events";
import { createHash } from "node:crypto";
import { join, extname } from "node:path";
import assert from "node:assert/strict";
const folder = process.argv[2];
if (!folder) throw new Error("Provide the extracted ZIP directory.");
const [label, revision, , , ...digests] = readFileSync(
  join(folder, "BUILD.txt"),
  "utf8",
)
  .trimEnd()
  .split(/\r?\n/);
const files = new Map();
for (const line of digests) {
  const [hash, path] = line.split("  ");
  if (!path || path.includes("..")) throw new Error("Invalid inventory entry");
  const bytes = readFileSync(join(folder, path));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), hash);
  files.set("/" + path, bytes);
}
console.log(label, revision, files.size, "files verified");
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".css": "text/css",
  ".txt": "text/plain",
};
const server = createServer((req, res) => {
  const path = req.url === "/" ? "/index.html" : req.url;
  if (!files.has(path)) return res.writeHead(404).end();
  res
    .writeHead(200, {
      "Content-Type": types[extname(path)],
      "Cache-Control": "no-store",
    })
    .end(files.get(path));
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const profile = mkdtempSync(join(tmpdir(), "atlas-intro-cold-"));
let ctx;
try {
  const base = "http://127.0.0.1:" + server.address().port + "/";
  const launch = () =>
    chromium.launchPersistentContext(profile, {
      executablePath: existsSync("/usr/bin/chromium")
        ? "/usr/bin/chromium"
        : undefined,
    });
  ctx = await launch();
  const first = await ctx.newPage();
  await first.goto(base);
  await first.waitForFunction(
    () => navigator.serviceWorker.controller?.state === "activated",
  );
  await first.locator(".ready").waitFor();
  await first.close();
  await new Promise((resolve) => server.close(resolve));
  await ctx.setOffline(true);
  let offline = await ctx.newPage();
  const errors = [];
  offline.on("pageerror", (e) => errors.push(e.message));
  assert((await offline.goto(base)).fromServiceWorker());
  await expect(offline.locator("article")).toHaveCount(ids.length);
  console.log(
    "Chromium",
    ctx.browser()?.version() ??
      (await offline.evaluate(() => navigator.userAgent)),
    "server stopped, offline library",
    ids.length,
  );
  await offline.locator("[data-classroom]").click();
  await offline.locator("[data-collect]").click();
  await offline.locator(".readings button").click();
  await offline.locator("[data-back-table]").click();
  await expect(offline.locator('[data-mean="0"]')).toHaveText("1.20");
  await offline.locator(".brand").click();
  await offline.locator("[data-first]").click();
  await offline.locator("[data-prediction=out]").click();
  await offline.locator("[data-lead=returnWire]").click();
  await ctx.close();
  ctx = await launch();
  await ctx.setOffline(true);
  offline = await ctx.newPage();
  offline.on("pageerror", (e) => errors.push(e.message));
  assert((await offline.goto(base)).fromServiceWorker());
  await expect(offline.locator("[data-first]")).toContainText("继续实验");
  await offline.locator("[data-first]").click();
  await expect(offline.locator("[data-lead=returnWire]")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  console.log(
    "Cold offline intro launch and wiring restore after full Chromium restart verified.",
  );
  await offline.goto(base + "#classroom/series");
  await expect(offline.locator('[data-mean="0"]')).toHaveText("1.20");
  await offline.locator("[data-room-teacher]").click();
  await expect(offline.locator("[data-teacher-export=student]")).toBeEnabled();
  console.log(
    "Server stopped. Recovered a classroom sample after Chromium restart and opened teacher exports.",
  );
  for (const id of ids) {
    await offline.goto(base + "#" + id);
    assert((await offline.reload()).fromServiceWorker());
    await expect(offline.locator("output")).toHaveText("0.000 s");
    await expect(offline.locator(".apparatus svg").first()).toBeVisible();
    const code = await offline.locator(".labcode").innerText();
    const readings = await offline.locator("[data-reading]").allTextContents();
    assert(
      readings.some((t) => t.length > 0 && Number.isFinite(Number(t))),
      id,
    );
    console.log("Opened offline", code, id);
  }
  assert.deepEqual(errors, []);
  console.log("Offline startup passed for all", ids.length, "workbenches.");
} finally {
  if (server.listening) server.close();
  await ctx?.close();
  rmSync(profile, { recursive: true, force: true });
}
