// Review-only update mechanism: never automatically imports unreviewed legal amendments.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
const source = "https://old.adilet.zan.kz/rus/docs/V2000020708";
if (!process.argv.includes("--network")) {
  const rows = JSON.parse(
    await readFile(
      new URL("../src/data/education/textbooks.json", import.meta.url),
    ),
  );
  console.log(
    `Offline validation: ${rows.length} records; 0 verified TOCs. Use --network to create an ignored review snapshot; no automatic admission changes.`,
  );
  process.exit(0);
}
try {
  const response = await fetch(source, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw Error(`HTTP ${response.status}`);
  const text = await response.text();
  if (!text.includes("V2000020708") || text.length < 10000)
    throw Error("Unexpected source page; manual review required");
  const sha256 = createHash("sha256").update(text).digest("hex");
  await mkdir(".cache/catalogue", { recursive: true });
  await writeFile(".cache/catalogue/current.html", text);
  await writeFile(
    ".cache/catalogue/review.json",
    JSON.stringify(
      {
        url: source,
        fetchedAt: new Date().toISOString(),
        sha256,
        status: "human-review-required",
      },
      null,
      2,
    ),
  );
  console.log(
    "Source snapshot saved to .cache/catalogue. Compare effective dates and rows manually before editing the TSV. No catalogue data changed.",
  );
} catch (e) {
  console.error(
    `Catalogue source check failed: ${e.message}. Existing reviewed data retained; freshness not confirmed.`,
  );
  process.exitCode = 1;
}
