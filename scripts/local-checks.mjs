// Run selected production checks on an isolated, temporary loopback origin.
import { preview } from "vite";
import { spawn } from "node:child_process";
import { once } from "node:events";
const selection = process.argv.slice(2);
const known = [
  "builder-panel",
  "records",
  "storage",
  "tablet-preview",
  "performance",
  "soak",
];
if (!selection.length || selection.some((name) => !known.includes(name)))
  throw Error("Choose one or more of " + known.join(", "));
const server = await preview({
  preview: {
    host: "127.0.0.1",
    port: Number(process.env.ATLAS_PORT ?? 4392),
    strictPort: true,
    open: false,
  },
});
try {
  const port = String(server.httpServer.address().port);
  for (const check of selection) {
    console.log("Check", check);
    const child = spawn(process.execPath, ["tests/" + check + ".mjs"], {
      stdio: "inherit",
      env: {
        ...process.env,
        ATLAS_PORT: port,
        ATLAS_BASE: "http://127.0.0.1:" + port,
      },
    });
    const [code] = await once(child, "exit");
    if (code !== 0) throw Error(check + " failed");
  }
} finally {
  await server.close();
}
