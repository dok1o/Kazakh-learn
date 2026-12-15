// Deterministic, explicit column mapping. Output remains pending, never approved by parser/AI.
import { readFile, writeFile } from "node:fs/promises";
import { parseCurriculum } from "../supabase/functions/_shared/curriculum/parser.ts";
const [stagePath, planPath, outPath] = process.argv.slice(2);
if (!stagePath || !planPath || !outPath)
  throw Error(
    "Usage: node --experimental-strip-types scripts/map-curriculum.mjs STAGE MAPPING OUTPUT",
  );
const stage = JSON.parse(await readFile(stagePath, "utf8")),
  plan = JSON.parse(await readFile(planPath, "utf8"));
if (stage.status !== "extracted-unverified" || !Array.isArray(stage.records))
  throw Error("Expected staged records");
const rows = stage.records;
const rights = {
  original: "original",
  licensed: "licensed",
  "public-domain": "public-domain",
  "metadata-processing-permitted": "metadata-only",
}[stage.permissionBasis];
const source = {
  url: stage.source,
  locator: plan.locator,
  checkedAt: plan.checkedAt,
  rights,
};
const topics = rows.slice(plan.skipRows ?? 0).map((row, index) => {
  const get = (name) => row[plan.columns[name]];
  const number = Number(get("number"));
  return {
    id: `${plan.bookId}:${plan.version}:${number}`,
    bookId: plan.bookId,
    number,
    title: get("title"),
    quarter: plan.quarter ?? null,
    section: plan.section,
    part: plan.part ?? null,
    pages:
      plan.columns.page !== undefined && get("page")
        ? [Number(get("page")), Number(get("page"))]
        : null,
    objectiveIds: plan.objectivesByNumber?.[number] ?? [],
    grammar: plan.grammarByNumber?.[number] ?? [],
    categories: [],
    skills: plan.skills,
    difficulty: plan.difficulty,
    required: [],
    recommended: [],
    related: [],
    source: {
      ...source,
      locator: `${source.locator}; extracted row ${index + 1}`,
    },
    status: "pending-review",
    contentVersion: plan.version,
  };
});
const c = parseCurriculum({
  schemaVersion: 1,
  id: plan.id,
  version: plan.version,
  bookId: plan.bookId,
  bookEdition: plan.bookEdition,
  coverage: "partial",
  source,
  topics,
  objectives: (plan.objectives ?? []).map((o) => ({
    ...o,
    status: "extracted",
  })),
  review: { status: "pending", reviewer: null, at: null },
});
await writeFile(outPath, JSON.stringify(c, null, 2) + "\n");
console.log(
  `${topics.length} pending topics; ${c.objectives.length} extracted objectives. No automatic publication.`,
);
