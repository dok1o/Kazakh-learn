// GitHub annotations remain accessible through Checks API even when the sandbox
// cannot download Actions blob artifacts. Only bounded assertion text is emitted.
import { readFileSync } from "node:fs";
let r;
try {
  r = JSON.parse(readFileSync(process.argv[2], "utf8"));
} catch {
  console.log(
    "::notice title=Browser results::No JSON result available; no success claimed.",
  );
  process.exit(0);
}
function safe(s) {
  return String(s)
    .replace(/\u001b\[[0-9;]*m/g, "")
    .replace(
      /(?:sb_secret_|gh[pousr]_|Bearer\s+)[A-Za-z0-9_.-]+/g,
      "[REDACTED]",
    )
    .replaceAll("%", "%25")
    .replaceAll("\r", "%0D")
    .replaceAll("\n", "%0A")
    .slice(0, 3500);
}
const stats = r.stats ?? {};
console.log("::notice title=Browser totals::" + safe(JSON.stringify(stats)));
function walk(s) {
  for (const spec of s.specs ?? [])
    for (const t of spec.tests ?? [])
      if (t.status !== "expected")
        console.log(
          "::notice title=Browser failure::" +
            safe(
              spec.title +
                " " +
                (t.results ?? [])
                  .flatMap((x) => x.errors ?? [])
                  .map((e) => e.message ?? "")
                  .join(" "),
            ),
        );
  for (const child of s.suites ?? []) walk(child);
}
for (const s of r.suites ?? []) walk(s);
