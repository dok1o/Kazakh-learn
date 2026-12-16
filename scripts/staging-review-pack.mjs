// Human/legal handoff only: this exporter never changes approval/status in sources.
import { readFile, writeFile, mkdir, cp } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { culturalModules } from "../src/data/cultural-modules.ts";
import { exerciseBank } from "../src/modules/curriculum-engine/exercise-bank.ts";
const root = "deliverables/TIL-independent-review";
await mkdir(root + "/materials", { recursive: true });
await mkdir(root + "/references", { recursive: true });
const read = async (p) => JSON.parse(await readFile(p, "utf8"));
const lessons = await read(".cache/curriculum-factory/lessons.json");
const foundations = await read(".cache/curriculum-factory/foundations.json");
if (
  lessons.length !== 100 ||
  foundations.length !== 106 ||
  culturalModules.length !== 12
)
  throw Error(
    "Unexpected content inventory; regenerate factory before review export",
  );
if (exerciseBank.length !== 1260) throw Error("Expected1260stable exercises");
await writeFile(
  root + "/materials/exercises-1260.json",
  JSON.stringify(exerciseBank, null, 2) + "\n",
);
await writeFile(
  root + "/LEGAL.tsv",
  "requirement\towner_or_reviewer\tevidence\tdecision\tcomment\n" +
    [
      "legal",
      "catalogue/covers",
      "catalogue/legal-links",
      "explore/legal-photography",
      "security/privacy",
    ]
      .map((id) => id + "\t\t\tpending-legal-review\t")
      .join("\n") +
    "\n",
);
const rows = [],
  manifest = [];
for (const [kind, items, id] of [
  ["lesson", lessons, (x) => x.topic.id],
  ["foundation", foundations, (x) => x.id],
  ["culture", culturalModules, (x) => x.id],
]) {
  for (const item of items) {
    const stable = id(item);
    if (!/^[\w:.-]+$/.test(stable)) throw Error("Unsafe material ID");
    const bytes = JSON.stringify(item, null, 2) + "\n",
      file = `materials/${kind}-${stable.replaceAll(":", "_")}.json`;
    await writeFile(root + "/" + file, bytes);
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    manifest.push({
      kind,
      id: stable,
      file,
      sha256,
      reviewStatus: "pending-independent-review",
    });
    rows.push(
      [
        kind,
        stable,
        sha256,
        "",
        "",
        "",
        "",
        "",
        "",
        "pending-independent-review",
        "",
        "",
      ].join("\t"),
    );
  }
}
await writeFile(
  root + "/manifest.json",
  JSON.stringify(
    {
      sourceCommit: execFileSync("git", ["rev-parse", "HEAD"], {
        encoding: "utf8",
      }).trim(),
      counts: { lessons: 100, exercises: 1260, foundations: 106, culture: 12 },
      humanApproval: false,
      materials: manifest,
    },
    null,
    2,
  ),
);
await writeFile(
  root + "/REVIEW.tsv",
  "kind\tid\tsha256\treviewer\tdate\tobjective_alignment\tkazakh_accuracy\tanswer_validity\tage_culture_safety\tdecision\tcomment\tsource_or_correction\n" +
    rows.join("\n") +
    "\n",
);
for (const path of [
  "docs/CURRICULUM_SOURCES.md",
  "docs/TEXTBOOK_COVERAGE.md",
  "docs/METHODOLOGY_REVIEW.md",
  "docs/PRIVACY_PILOT.md",
  "docs/review/CULTURE_KK.md",
  "docs/review/INTERFACE_LANGUAGE_REVIEW.md",
  "src/data/education/textbooks.json",
  "src/data/education/objectives.json",
  "src/data/education/route-11.json",
])
  await cp(path, root + "/references/" + path.split("/").at(-1));
await writeFile(
  root + "/START_HERE.md",
  `# TIL: independent review, NOT approval\n\n100original school lessons,106foundations,12culture modules. Structured JSON retains all task keys, goals, rubrics and source/status metadata. references/ contains91catalogue records and exact limits, objectives, program route, full kk/ru/en interface export and cultural review text. Metadata does not establish full annual coverage; no new TOCs or recordings are invented.\n\n1. Choose a material ID in manifest.json; REVIEW.tsv binds comments to exact SHA256. Reviewer identity only with consent; do not put student data in the form.\n2. Inspect all goals, text, grammar, answer/alternatives, feedback, age and cultural suitability. For foundations check exceptions/forms; for UI check kk/ru/en language switching and errors. Audio and physical camera/device evidence must be supplied separately. Empty or unchecked cells mean not reviewed.\n3. decision: pending-independent-review / changes-requested / approved-for-this-version. Include exact correction, rationale and permitted primary source. A TSV decision does not grant a server role or publish anything.\n4. Teacher edits draft; independent authorized methodist checks version in Studio → server review; author cannot approve own work. Six checks and comment required. Only server administrator can publish an Approved revision. Content edit resets Draft and invalidates prior approval. Do not publish this package automatically.\n5. A reviewer must test physical sizes/camera/audio with real devices separately. Developer/browser emulation is not independent human acceptance.\n\nLegal reviewer: references/PRIVACY_PILOT.md lists actual fields, purpose/hosting/consent/retention gaps, rights/source-link limits and five legal decisions. Do not infer Kazakhstan compliance from RLS or this package. No public-school/minor-data approval included.\n`,
);
execFileSync("python3", [
  "-c",
  `import pathlib,zipfile\nr=pathlib.Path('${root}')\nwith zipfile.ZipFile('deliverables/TIL-independent-review.zip','w',zipfile.ZIP_DEFLATED) as z:\n for p in sorted(r.rglob('*')):\n  if p.is_file(): z.write(p,p.relative_to(r.parent))`,
]);
console.log(
  "Review ZIP exported:100lessons/106foundations/12culture; all decisions pending.",
);
