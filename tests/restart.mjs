import { ids } from "../src/core/types.ts";
// Classroom continuity across an actual Chromium process restart, plus
// snapshot portability into clean offline Firefox and WebKit contexts.
import { chromium, firefox, webkit, expect } from "@playwright/test";
import { createServer } from "node:http";
import { once } from "node:events";
import {
  mkdtempSync,
  readFileSync,
  readdirSync,
  existsSync,
  rmSync,
} from "node:fs";
import { join, extname } from "node:path";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
const dir = process.argv[2] || "dist";
const profile = mkdtempSync(join(tmpdir(), "physics-atlas-browser-"));
const mime = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".txt": "text/plain",
};
const files = new Map(
  readdirSync(dir, { recursive: true })
    .filter((p) => mime[extname(p)])
    .map((p) => ["/" + p.split("\\").join("/"), readFileSync(join(dir, p))]),
);
const serve = (req, res) => {
  const key = req.url === "/" ? "/index.html" : req.url;
  if (!files.has(key)) return res.writeHead(404).end();
  res
    .writeHead(200, {
      "Content-Type": mime[extname(key)],
      "Cache-Control": "no-store",
    })
    .end(files.get(key));
};
const server = createServer(serve);
const destination = createServer(serve);
destination.listen(0, "127.0.0.1");
await once(destination, "listening");
const other = "http://127.0.0.1:" + destination.address().port + "/";
server.listen(0, "127.0.0.1");
await once(server, "listening");
const base = "http://127.0.0.1:" + server.address().port + "/";

const portable = new Map();
const button = (page, name) => page.getByRole("button", { name, exact: true });
const launch = () =>
  chromium.launchPersistentContext(profile, {
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
  });
const note = (id) => "跨设备 · " + id;
async function prepare(ctx, url = base) {
  const page = await ctx.newPage();
  await page.goto(url);
  await page.locator(".ready").waitFor();
  await ctx.setOffline(true);
  await page.reload();
  await expect(page.locator("article")).toHaveCount(ids.length);
  return page;
}
async function checkFile(page, id, buffer) {
  await button(page, "实验记录").click();
  await page.locator("input[type=file]").setInputFiles({
    name: id + ".json",
    mimeType: "application/json",
    buffer,
  });
  await expect(page.locator("textarea")).toHaveValue(note(id));
  await expect(page.locator(".readings button")).toContainText("(1)");
  const run = JSON.parse(buffer.toString()).run;
  const time = await page.locator("output").innerText();
  assert(Math.abs(parseFloat(time) - run.s.t) < 0.00051);
  assert.equal(new URL(page.url()).hash, "#" + id);
  for (const [k, v] of Object.entries(run.rows.at(-1))) {
    if (k.startsWith("p.") || k === "t") continue;
    const actual = await page.locator('[data-reading="' + k + '"]').innerText();
    if (v === null) assert.equal(actual, "—");
    else
      assert(
        Math.abs(Number(actual) - v) <= Math.max(1e-9, Math.abs(v) * 5.01e-6),
        id + " " + k + " " + v + " " + actual,
      );
  }
  await button(page, "单步").click();
  assert(
    parseFloat(await page.locator("output").innerText()) > parseFloat(time),
  );
}
let ctx, browser;
try {
  ctx = await launch();
  const page = await prepare(ctx);
  for (const id of ids) {
    await page.goto(base + "#" + id);
    await page.reload();
    await button(page, "单步").click();
    await page.locator(".readings button").click();
    await page.locator("textarea").fill(note(id));
    await button(page, "保存").click();
    await expect(page.locator(".notice")).toContainText("已保存");
    const pending = page.waitForEvent("download");
    await button(page, "JSON").click();
    portable.set(id, readFileSync(await (await pending).path()));
  }
  await ctx.close();
  console.log("Offline export and local save", portable.size);
  for (const engine of [firefox, webkit]) {
    browser = await engine.launch(
      engine === webkit
        ? { executablePath: process.env.WEBKIT_BIN || webkit.executablePath() }
        : {},
    );
    ctx = await browser.newContext();
    assert.notEqual(other, base);
    const target = await prepare(ctx, other);
    for (const [id, buffer] of portable) await checkFile(target, id, buffer);
    console.log(
      engine.name(),
      browser.version(),
      "offline imported on second origin, checked and advanced",
      portable.size,
    );
    await browser.close();
  }
  await new Promise((resolve) => destination.close(resolve));
  await new Promise((resolve) => server.close(resolve));
  ctx = await launch();
  const cold = await ctx.newPage();
  await cold.goto(base);
  await expect(cold.locator("article")).toHaveCount(ids.length);
  await button(cold, "实验记录").click();
  await expect(cold.locator(".saved .plain")).toHaveCount(ids.length);
  const visited = new Set();
  for (let i = 0; i < ids.length; i++) {
    await cold.locator(".saved .plain").nth(i).click();
    await expect(cold.locator("output")).toHaveText("0.050 s");
    const id = new URL(cold.url()).hash.slice(1);
    visited.add(id);
    await expect(cold.locator("textarea")).toHaveValue(note(id));
    await button(cold, "单步").click();
    await expect(cold.locator("output")).toHaveText("0.100 s");
    await button(cold, "实验记录").click();
  }
  assert.deepEqual(visited, new Set(ids));
  console.log(
    "Chromium restarted with server stopped. Reopened and advanced",
    visited.size,
  );
} finally {
  await ctx?.close();
  await browser?.close();
  if (server.listening) server.close();
  if (destination.listening) destination.close();
  rmSync(profile, { recursive: true, force: true });
}
