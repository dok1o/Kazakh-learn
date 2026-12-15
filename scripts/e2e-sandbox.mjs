// Browser and runtime libraries come from npm; no external browser CDN required.
import chromium from "@sparticuz/chromium";
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { brotliDecompressSync } from "node:zlib";
import { tmpdir } from "node:os";
import { join } from "node:path";
const dir = join(tmpdir(), "til-browser-runtime");
mkdirSync(dir, { recursive: true });
writeFileSync(
  join(dir, "runtime.tar"),
  brotliDecompressSync(
    readFileSync(
      new URL(
        "../node_modules/@sparticuz/chromium/bin/al2023.tar.br",
        import.meta.url,
      ),
    ),
  ),
);
const extract = spawnSync("tar", ["-xf", join(dir, "runtime.tar"), "-C", dir], {
  stdio: "inherit",
});
if (extract.status !== 0) process.exit(1);
const executablePath = await chromium.executablePath();
const result = spawnSync(
  "npx",
  ["playwright", "test", ...process.argv.slice(2)],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      CHROMIUM_PATH: executablePath,
      LD_LIBRARY_PATH: `${join(dir, "lib")}:${tmpdir()}:${process.env.LD_LIBRARY_PATH ?? ""}`,
    },
  },
);
process.exit(result.status ?? 1);
