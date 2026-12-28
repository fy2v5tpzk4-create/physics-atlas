import { ids as currentIds } from "../src/core/types.ts";
// Run after npm run build with node tests/upgrade.mjs [candidate-dist].
// Requires git history containing 7bb2e48, tar and an installed Chromium.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, extname, resolve, sep } from "node:path";
import { chromium, expect } from "@playwright/test";

const root = resolve(import.meta.dirname, "..");
const base = [
  "089da72",
  "fffe7f8",
  "a06372f",
  "27c470f",
  "8e11df3",
  "a1a2400",
].includes(process.argv[3])
  ? process.argv[3]
  : "7bb2e48";
const scope = "/school/physics/";
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
  ".txt": "text/plain",
};

// Freeze the asset inventory, so a later build cannot mix revisions.
function assets(dir) {
  const files = new Map();
  for (const path of readdirSync(dir, { recursive: true })) {
    if (!types[extname(path)]) continue;
    files.set(scope + path.split(sep).join("/"), readFileSync(join(dir, path)));
  }
  assert(
    files.has(scope + "sw.js") && files.has(scope + "index.html"),
    "Expected a built PWA",
  );
  return files;
}

function baseline(dir) {
  const archive = execFileSync("git", ["archive", base], {
    cwd: root,
    maxBuffer: 16 * 1024 * 1024,
  });
  execFileSync("tar", ["-xf", "-", "-C", dir], { input: archive });
  symlinkSync(
    join(root, "node_modules"),
    join(dir, "node_modules"),
    "junction",
  );
  execFileSync("npm", ["run", "build"], { cwd: dir, stdio: "inherit" });
  return assets(join(dir, "dist"));
}

async function cacheNames(page) {
  return page.evaluate(() => caches.keys());
}
async function checkCache(page, cache, files) {
  const paths = await page.evaluate(async (name) => {
    const entries = await (await caches.open(name)).keys();
    return entries.map((item) => new URL(item.url).pathname).sort();
  }, cache);
  assert.deepEqual(
    paths,
    [...files.keys()].filter((key) => key !== scope + "sw.js").sort(),
  );
}

const ids =
  base !== "7bb2e48"
    ? ["fall", ...currentIds.filter((id) => id !== "fall")]
    : ["fall", "spring", "pendulum", "lever", "ohm"];
const note = (id) => "旧版测量 · " + id + " · 0.050 s";
const button = (page, name) => page.getByRole("button", { name, exact: true });

async function records(page) {
  return page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const connection = indexedDB.open("physics-atlas-v1");
        connection.onerror = () => reject(connection.error);
        connection.onsuccess = () => {
          const db = connection.result;
          const request = db.transaction("labs").objectStore("labs").getAll();
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
          db.close();
        };
      }),
  );
}
async function createSaves(page, baseUrl) {
  for (const id of ids) {
    await page.goto(baseUrl + "#" + id);
    await page.locator("input[type=range]").first().press("ArrowRight");
    await button(page, "单步").click();
    await expect(page.locator("output")).toHaveText("0.050 s");
    await page.locator(".readings button").click();

    await page.locator("textarea").fill(note(id));
    await button(page, "保存").click();
    await expect(page.locator(".notice")).toContainText("已保存");
  }
  await button(page, "实验记录").click();
  await expect(page.locator(".saved")).toHaveCount(ids.length);
  return records(page);
}

async function checkSaves(page, saved) {
  assert.deepEqual(await records(page), saved);
  for (const [index, id] of ids.toReversed().entries()) {
    await button(page, "实验记录").click();
    await expect(page.locator(".saved")).toHaveCount(ids.length);
    await page.locator(".saved .plain").nth(index).click();
    await expect(page.locator("textarea")).toHaveValue(note(id));
    assert.equal(new URL(page.url()).hash, "#" + id);
    await expect(page.locator("output")).toHaveText("0.050 s");
    await expect(page.locator(".readings button")).toContainText("(1)");
    // The alpha displayed five significant figures, this build displays six.
    // Compare with the original full-precision manual mark.
    const mark = saved.find((item) => item.run.id === id).marks[0];
    const displayed = await page
      .locator("[data-reading]")
      .evaluateAll((nodes) =>
        nodes.map((n) => [n.dataset.reading, n.textContent]),
      );
    assert(displayed.length > 0);
    for (const [key, value] of displayed)
      assert.equal(+value, Number(mark[key].toPrecision(6)), id + " " + key);
    await button(page, "单步").click();
    await expect(page.locator("output")).toHaveText("0.100 s");
  }
  // Persist the resumed fall run while still disconnected, then open it again.
  await page.locator(".readings button").click();
  await button(page, "保存").click();
  await expect(page.locator(".notice")).toContainText("已保存");
  await page.reload();
  await button(page, "实验记录").click();
  await expect(page.locator(".saved")).toHaveCount(ids.length + 1);
  await page.locator(".saved .plain").first().click();
  await expect(page.locator("textarea")).toHaveValue(note("fall"));
  await expect(page.locator(".readings button")).toContainText("(2)");
  await expect(page.locator("output")).toHaveText("0.100 s");
}

const candidate = assets(resolve(process.argv[2] ?? join(root, "dist")));
const temp = mkdtempSync(join(tmpdir(), "physics-atlas-upgrade-"));
let browser, server;
try {
  const old = baseline(temp);
  let deployed = old;
  server = createServer((req, res) => {
    const key = new URL(req.url, "http://localhost").pathname;
    if (key === "/status") {
      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end("<title>Outside the application scope</title>");
    }
    const path = key === scope ? scope + "index.html" : key;
    const file = deployed.get(path);
    if (!file) {
      res.writeHead(404);
      return res.end();
    }
    res.writeHead(200, {
      "Content-Type": types[extname(path)],
      "Cache-Control": "no-cache",
    });
    res.end(file);
  });
  await new Promise((resolve, reject) =>
    server.once("error", reject).listen(0, "127.0.0.1", resolve),
  );
  const origin = "http://127.0.0.1:" + server.address().port;
  const url = origin + scope;
  browser = await chromium.launch({
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
  });
  const ctx = await browser.newContext();
  const errors = [];
  ctx.on("page", (p) => p.on("pageerror", (e) => errors.push(e.message)));
  ctx.setDefaultTimeout(12000);
  const page = await ctx.newPage();
  await page.goto(url);
  await expect(page.locator("article")).toHaveCount(ids.length);
  await page.waitForFunction(
    () => navigator.serviceWorker.controller?.state === "activated",
  );
  const initial = await cacheNames(page);
  assert.equal(initial.length, 1);
  assert(initial[0].startsWith("atlas:" + url + ":"));
  await checkCache(page, initial[0], old);
  assert((await page.reload()).fromServiceWorker());
  const saved = await createSaves(page, url);
  console.log(
    "Baseline verified",
    initial[0],
    ids.length + " saved labs at " + base,
  );

  if (["a06372f", "fffe7f8", "089da72"].includes(base)) {
    await page.locator(".brand").click();
    for (const selector of [
      "[data-first]",
      "[data-prediction=change]",
      "[data-lead=returnWire]",
      "[data-lead=feed]",
      "[data-slot=inline]",
      '[data-part="10"]',
      "[data-slot=across]",
      '[data-part="11"]',
      "[data-action=record]",
    ]) {
      await page.locator(selector).click();
    }
    await expect(page.locator(".first-records tbody tr")).toHaveCount(1);
  }

  if (base === "089da72") {
    await page.locator("[data-classroom]").click();
    await page.locator("[data-collect]").click();
    await page.locator(".readings button").click();
    await page.locator("[data-back-table]").click();
    await expect(page.locator('[data-mean="0"]')).toHaveText("1.20");
    await page.locator("[data-room-teacher]").click();
    await page.locator("[data-teacher-title]").fill("旧课堂任务");
    await page.locator("[data-teacher-reveal]").click();
    await page.locator("[data-teacher-answer]").fill("旧教师笔记");
    await page.locator(".brand").click();
  }
  if (base === "089da72") {
    // Use the old app to populate its single "latest" slot, separately from
    // notebook saves and the teaching tools. Do not inject a recovery object.
    await page.goto(url + "#fall");
    await page.locator(".results > label textarea").fill("旧版未存档草稿");
    await page.locator(".brand").click();
    await expect(page.locator(".quick")).toContainText("自由落体");
  }
  deployed = candidate;
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    await reg.update();
  });
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const reg = await navigator.serviceWorker.ready;
        return (
          reg.waiting?.state === "installed" &&
          reg.active === navigator.serviceWorker.controller
        );
      }),
    )
    .toBe(true);
  const installed = await cacheNames(page);
  assert.equal(installed.length, 2);
  assert(installed.includes(initial[0]));
  const next = installed.find((name) => name !== initial[0]);
  assert(next.startsWith("atlas:" + url + ":"));
  await checkCache(page, next, candidate);
  await page.close();
  assert.equal(ctx.pages().length, 0);

  // Observe activation from outside the worker's scope to avoid racing navigation.
  const check = await ctx.newPage();
  await check.goto(origin + "/status");
  await expect
    .poll(() =>
      check.evaluate(async (app) => {
        const reg = await navigator.serviceWorker.getRegistration(app);
        return (
          reg?.active?.state === "activated" && !reg.waiting && !reg.installing
        );
      }, url),
    )
    .toBe(true);
  assert.deepEqual(await cacheNames(check), [next]);
  await check.close();

  const current = await ctx.newPage();
  assert((await current.goto(url)).fromServiceWorker());
  await expect(current.locator("article")).toHaveCount(currentIds.length);
  deployed = new Map(); // Make even worker-initiated network fallback impossible.
  await ctx.setOffline(true);
  assert((await current.reload()).fromServiceWorker());
  await expect(current.locator("article")).toHaveCount(currentIds.length);
  if (base === "27c470f") {
    await current.locator("[data-first]").click();
    await current.locator("[data-prediction=out]").click();
    await current.locator("[data-lead=returnWire]").click();
    await current.locator("[data-exit]").click();
    await expect(current.locator("[data-first]")).toContainText("继续实验");
    console.log(
      "Intro path entered offline after upgrading RC and before comparing every saved record.",
    );
  }
  if (["a06372f", "fffe7f8", "089da72"].includes(base)) {
    await expect(current.locator("[data-first]")).toContainText("继续实验");
    await current.locator("[data-first]").click();
    await expect(current.locator(".first-records tbody tr")).toHaveCount(1);
    await expect(current.locator("[data-value=current]")).toHaveText("0.5 A");
    await current.locator(".take-bulb").click();
    await current.locator("[data-action=record]").click();
    await expect(current.locator(".first-records tbody tr")).toHaveCount(2);
    await current.locator("[data-exit]").click();
    console.log(
      "Intro draft, wiring and first observation recovered after upgrade. Second measurement recorded offline.",
    );
  }
  if (base === "089da72") {
    await current.locator("[data-classroom]").click();
    await expect(current.locator('[data-mean="0"]')).toHaveText("1.20");
    await current.locator("[data-room-teacher]").click();
    await expect(current.locator("[data-teacher-title]")).toHaveValue(
      "旧课堂任务",
    );
    await current.locator("[data-teacher-reveal]").click();
    await expect(current.locator("[data-teacher-answer]")).toHaveValue(
      "旧教师笔记",
    );
    await current.locator(".brand").click();
    console.log(
      "Offline upgrade retained both student table and teacher task.",
    );
  }
  if (base === "089da72") {
    await current.locator(".quick button").first().click();
    await expect(current.locator(".results > label textarea")).toHaveValue(
      "旧版未存档草稿",
    );
    await button(current, "单步").click();
    await current.locator(".brand").click();
    await current.reload();
    await expect(current.locator(".quick")).toHaveCount(1);
    await current.locator(".quick button").first().click();
    await expect(current.locator(".timer output")).toHaveText("0.050 s");
    await expect(current.locator(".results > label textarea")).toHaveValue(
      "旧版未存档草稿",
    );
    console.log(
      "Legacy latest slot reopened and updated offline without a new notebook save.",
    );
  }
  await checkSaves(current, saved);
  assert.deepEqual(errors, []);
  console.log(
    "Upgrade verified",
    next,
    currentIds.length +
      " labs offline, " +
      ids.length +
      " saves resumed and one re-saved",
    browser.version(),
  );
} finally {
  try {
    await browser?.close();
  } finally {
    if (server?.listening) {
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
    }
    rmSync(temp, { recursive: true, force: true });
  }
}
