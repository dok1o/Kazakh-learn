import { readFileSync } from "node:fs";
const registry = JSON.parse(
  readFileSync(
    new URL("../data/readiness/requirements.json", import.meta.url),
    "utf8",
  ),
);
const ids = new Set();
for (const row of registry.requirements) {
  if (
    ids.has(row.id) ||
    !registry.statuses.includes(row.status) ||
    !row.evidence ||
    !row.acceptance
  )
    throw Error("Invalid or duplicate requirement metadata");
  ids.add(row.id);
}
for (const row of registry.requirements)
  if (row.parent && !ids.has(row.parent))
    throw Error("Unknown parent requirement");
const counts = Object.fromEntries(
  registry.statuses.map((s) => [
    s,
    registry.requirements.filter((r) => r.status === s).length,
  ]),
);
const local = registry.requirements.filter(
  (r) => r.phase !== "C" && r.status === "Unfinished",
);
const external = registry.requirements.filter((r) =>
  [
    "External Dependency Required",
    "Implemented—Cloud Verification Required",
  ].includes(r.status),
);
const human = registry.requirements.filter(
  (r) => r.status === "Human Review Required",
);
const legal = registry.requirements.filter(
  (r) => r.status === "Legal Review Required",
);
// This is a conservative report, NOT the final 14-condition contractual gate,
// a cloud authorization token, or a replacement for independently reviewed QA.
const passed =
  registry.registryComplete === true &&
  registry.gatePassed === true &&
  local.length === 0;
console.log(
  JSON.stringify(
    {
      phase: registry.phase,
      registryReconciled: registry.registryComplete,
      counts,
      cloudGatePassed: passed,
      unfinishedLocal: local.map((r) => r.id),
      externalVerification: external.map((r) => r.id),
      humanReview: human.map((r) => r.id),
      legalReview: legal.map((r) => r.id),
      networkUsed: false,
      scope: "Local inventory; not independent production acceptance",
    },
    null,
    2,
  ),
);
if (!passed) process.exitCode = 2;
