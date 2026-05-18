/**
 * Cross-platform dev entry: sets PORT / NODE_ENV defaults, builds, then starts the server.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

if (!process.env.PORT) process.env.PORT = "8787";
if (!process.env.NODE_ENV) process.env.NODE_ENV = "development";

let r = spawnSync(process.execPath, ["./build.mjs"], {
  cwd: root,
  stdio: "inherit",
});
if (r.status !== 0) process.exit(r.status ?? 1);

r = spawnSync(process.execPath, ["--enable-source-maps", "./dist/index.mjs"], {
  cwd: root,
  stdio: "inherit",
});
process.exit(r.status ?? 1);
