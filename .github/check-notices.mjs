import { strict as assert } from "node:assert";
import { readFileSync, readdirSync } from "node:fs";
import { build } from "vite";
import { licenseFiles } from "../scripts/licenses.mjs";

licenseFiles();
assert.ok(
  readFileSync("THIRD_PARTY", "utf8").endsWith(
    readFileSync("public/NOTICE.txt", "utf8"),
  ),
);
assert.deepEqual(readFileSync("dist/LICENSE.txt"), readFileSync("LICENSE"));
assert.deepEqual(
  readFileSync("dist/NOTICE.txt"),
  readFileSync("public/NOTICE.txt"),
);
const fonts = readdirSync("dist/assets").filter((n) =>
  /\.(?:woff2?|eot|[ot]tf)$/i.test(n),
);
assert.equal(fonts.length, 1, "Review shipped fonts");
assert.ok(
  readFileSync("dist/assets/" + fonts[0]).equals(
    readFileSync(
      "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
    ),
  ),
  "Bundled Inter font differs from the upstream package",
);

// Inspect actual bundled module identities instead of guessing from npm's dev flag.
// write:false leaves the production output and its offline hashes intact.
const external = new Set();
let workerSeen = false;
function trace() {
  return {
    name: "audit-browser-modules",
    generateBundle(_, bundle) {
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== "chunk") continue;
        for (const id of Object.keys(chunk.modules)) {
          const path = id.replaceAll("\\", "/");
          const pkg = path.match(/.*\/node_modules\/((?:@[^/]+\/)?[^/]+)/);
          if (pkg) external.add(pkg[1]);
          else if (path.startsWith("\0")) external.add(path.slice(1));
          if (path.endsWith("/src/core/verify.worker.ts")) workerSeen = true;
        }
      }
    },
  };
}
await build({
  logLevel: "silent",
  build: { write: false },
  plugins: [trace()],
  worker: { plugins: () => [trace()] },
});
assert.ok(workerSeen, "Worker missing from module review");
assert.deepEqual(
  external,
  new Set([
    "react",
    "react-dom",
    "scheduler",
    "lucide-react",
    "vite/modulepreload-polyfill.js",
    "vite/preload-helper.js",
    "rolldown/runtime.js",
  ]),
  "Browser modules changed. Review licenses and generated helper notices.",
);
console.log(
  "Verified dependency inventory, runtime notices, Inter font and browser/worker module set.",
);
