import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const isBun = typeof Bun !== "undefined" || !!process.versions.bun;
const userArgs = process.argv.slice(2);
const testFiles = ["tests/cli.test.mjs", "tests/registry.test.mjs"];

if (isBun) {
  const args = ["test", ...testFiles, ...userArgs];
  const res = spawnSync("bun", args, { stdio: "inherit", cwd: ROOT });
  process.exit(res.status ?? 0);
} else {
  const args = ["--test", ...testFiles, ...userArgs];
  const res = spawnSync(process.execPath, args, { stdio: "inherit", cwd: ROOT });
  process.exit(res.status ?? 0);
}
