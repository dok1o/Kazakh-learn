// Processes OBSERVED operator-supplied runs only. It never invokes a model or creates outcomes.
import { readFile, writeFile } from "node:fs/promises";
const [input, output] = process.argv.slice(2);
if (!input || !output)
  throw Error(
    "Usage: node scripts/evaluate-curriculum-engine.mjs observed.jsonl report.json",
  );
const rows = (await readFile(input, "utf8"))
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((line) => JSON.parse(line));
const modes = ["linear", "ai-only", "til-hybrid"];
for (const r of rows) {
  if (
    !modes.includes(r.mode) ||
    r.observed !== true ||
    !r.runId ||
    !r.reviewer ||
    !r.datasetVersion ||
    !Number.isFinite(Date.parse(r.at)) ||
    ![
      r.latencyMs,
      r.preparationMs,
      r.costUsd,
      r.reviewedItems,
      r.errorItems,
      r.relevantPracticeItems,
      r.practiceItems,
    ].every((n) => Number.isFinite(n) && n >= 0) ||
    r.errorItems > r.reviewedItems ||
    r.relevantPracticeItems > r.practiceItems ||
    !Array.isArray(r.expectedObjectives) ||
    !r.expectedObjectives.length ||
    !Array.isArray(r.coveredObjectives)
  )
    throw Error("Incomplete or inconsistent observed run");
}
if (new Set(rows.map((r) => r.runId)).size !== rows.length)
  throw Error("Duplicate run ID");
const report = {
  status: "observations-not-causal-evidence",
  educationalOutcomes:
    "Require consented real pilot with pre/post and delayed assessments; not inferred from content or latency.",
  groups: modes.map((mode) => {
    const group = rows.filter((r) => r.mode === mode),
      sum = (k) => group.reduce((n, r) => n + r[k], 0);
    return {
      mode,
      runs: group.length,
      datasetVersions: [...new Set(group.map((r) => r.datasetVersion))],
      meanLatencyMs: group.length ? sum("latencyMs") / group.length : null,
      meanPreparationMs: group.length
        ? sum("preparationMs") / group.length
        : null,
      totalCostUsd: sum("costUsd"),
      materialErrorRate: sum("reviewedItems")
        ? sum("errorItems") / sum("reviewedItems")
        : null,
      practiceRelevance: sum("practiceItems")
        ? sum("relevantPracticeItems") / sum("practiceItems")
        : null,
      meanObjectiveCoverage: group.length
        ? group.reduce(
            (n, r) =>
              n +
              new Set(
                r.coveredObjectives.filter((id) =>
                  r.expectedObjectives.includes(id),
                ),
              ).size /
                new Set(r.expectedObjectives).size,
            0,
          ) / group.length
        : null,
    };
  }),
};
await writeFile(output, JSON.stringify(report, null, 2) + "\n");
console.log("Observed-run report written. No pilot outcomes estimated.");
