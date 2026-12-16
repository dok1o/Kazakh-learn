// Reproducible single-module artifact for the connector's body-only deployment API.
// All local modules and all91catalogue records are retained; no source projection.
// esbuild is a pinned packaging tool, not a runtime/application dependency.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const out = "supabase/functions/curriculum-lesson/deploy.mjs";
execFileSync(
  "npx",
  [
    "--yes",
    "esbuild@0.28.2",
    "supabase/functions/curriculum-lesson/index.ts",
    "--bundle",
    "--format=esm",
    "--platform=neutral",
    "--alias:zod=npm:zod@4",
    "--alias:@supabase/supabase-js=npm:@supabase/supabase-js@2",
    "--external:npm:*",
    "--minify-whitespace",
    `--outfile=${out}`,
  ],
  { stdio: "inherit" },
);
const bytes = readFileSync(out);
if (/sb_secret_|-----BEGIN .*PRIVATE KEY-----/.test(bytes.toString()))
  throw Error("Unexpected credential pattern in artifact");
writeFileSync(
  out + ".sha256",
  createHash("sha256").update(bytes).digest("hex") + "\n",
);
console.log(
  "Packed complete curriculum Edge source; no deployment or model request performed.",
);
