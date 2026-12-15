import { readFile, writeFile } from "node:fs/promises";
const root = new URL("../src/data/education/", import.meta.url);
const load = async (name) =>
  JSON.parse(await readFile(new URL(name, root), "utf8"));
const books = await load("textbooks.json");
const goals = await load("objectives.json");
const route = await load("route-11.json");
const lesson = await load("pilot-lesson.json");
const unique = (rows) => new Set(rows.map((x) => x.id)).size === rows.length;
function check(ok, msg) {
  if (!ok) throw Error(msg);
}
check(
  unique(books) && unique(goals) && unique(route.units),
  "Duplicate stable IDs",
);
for (const b of books) {
  check(
    b.grade >= 1 &&
      b.grade <= 11 &&
      b.authors.length &&
      b.publisher &&
      b.year &&
      b.officialUrl.startsWith("https://old.adilet.zan.kz/"),
    "Missing textbook provenance",
  );
  check(b.lastChecked <= "2026-10-20", "Future check date");
  check(
    b.electronicUrl === null || b.electronicUrl.startsWith("https://"),
    "Invalid electronic URL",
  );
}
for (const o of goals)
  check(
    /^11\.[1-5]\.[1-6]\.[1-7]$/.test(o.id) &&
      o.sourceText &&
      o.locator &&
      o.sourceUrl,
    "Invalid objective provenance",
  );
check(
  route.textbookIds.every((id) => books.some((b) => b.id === id)),
  "Unknown textbook",
);
check(
  lesson.objectiveIds.every((id) => goals.some((o) => o.id === id)),
  "Unknown objective",
);
check(
  route.units.some((u) => u.id === lesson.unitId),
  "Unknown unit",
);
check(
  !lesson.teacherVerified && route.units.every((u) => !u.teacherVerified),
  "Unsubstantiated teacher approval",
);
if (process.argv.includes("--export")) {
  const csv = (rows) =>
    rows
      .map((r) =>
        r
          .map((v) => '"' + String(v ?? "").replaceAll('"', '""') + '"')
          .join(","),
      )
      .join("\n") + "\n";
  await writeFile(
    new URL("textbooks.csv", root),
    csv([
      [
        "id",
        "grade",
        "subject",
        "medium",
        "track",
        "title",
        "authors",
        "publisher",
        "year",
        "parts",
        "officialUrl",
        "electronicUrl",
        "admission",
        "lastChecked",
      ],
      ...books.map((b) => [
        b.id,
        b.grade,
        b.subject,
        b.medium,
        b.track,
        b.title,
        b.authors.join("; "),
        b.publisher,
        b.year,
        b.parts.join(";"),
        b.officialUrl,
        b.electronicUrl,
        b.admission,
        b.lastChecked,
      ]),
    ]),
  );
  await writeFile(
    new URL("objectives.csv", root),
    csv([
      [
        "id",
        "skill",
        "sourceText",
        "sourceLanguage",
        "sourceUrl",
        "locator",
        "status",
      ],
      ...goals.map((o) => [
        o.id,
        o.skill,
        o.sourceText,
        o.sourceLanguage,
        o.sourceUrl,
        o.locator,
        o.status,
      ]),
    ]),
  );
}
console.log(
  `Validated ${books.length} book records, ${goals.length} objectives, ${route.units.length} route units, 1 original draft lesson. No complete-grade claim.`,
);
