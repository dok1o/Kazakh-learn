// Reviewed transcription -> deterministic data. Never generates authors, contents or approvals.
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const dir = new URL("../src/data/education/", import.meta.url);
const old = JSON.parse(await readFile(new URL("textbooks.json", dir), "utf8"));
const raw = await readFile(
  new URL("../data/catalogue/order216-2026-07.tsv", import.meta.url),
  "utf8",
);
const [head, ...lines] = raw.trimEnd().split("\n");
const headers = head.split("\t");
const key = (b) =>
  [b.medium, b.grade, b.track, b.subject, b.year, b.publisher].join("|");
const records = lines.map((line) => {
  const r = Object.fromEntries(
    headers.map((h, i) => [h, line.split("\t")[i] ?? ""]),
  );
  const base = {
    medium: r.medium,
    grade: Number(r.grade),
    track: r.track,
    subject: r.subject,
    year: Number(r.year),
    publisher: r.publisher,
  };
  const prev = old.find((b) => key(b) === key(base));
  const id =
    prev?.id ??
    "216-" +
      createHash("sha256")
        .update(key(base) + "|" + r.authors)
        .digest("hex")
        .slice(0, 16);
  return {
    ...base,
    id,
    title: prev?.title ?? r.subject,
    authors: r.authors.split(";"),
    parts: r.parts ? r.parts.split(",").map(Number) : [],
    officialUrl:
      "https://old.adilet.zan.kz/rus/archive/docs/V2000020708/14.07.2026",
    sourceLocator: `Учебники 1–11; medium=${r.medium}; grade=${r.grade}; track=${r.track}; row=${r.row}`,
    electronicUrl: null,
    cover: null,
    coverRights: "no-republication-permission-confirmed",
    admission: "listed-in-july-2026-edition",
    effectiveFrom: null,
    withdrawalAt: r.withdrawal || null,
    effectivityNote:
      "General July amendment published 16.07.2026; listed delayed exclusions retained until 01.01.2027. Not a legal opinion.",
    contentStatus: "metadata-only",
    tocStatus: "unverified",
    lastChecked: "2026-10-20",
  };
});
if (new Set(records.map((b) => b.id)).size !== records.length)
  throw Error("Duplicate catalogue IDs");
// Publisher legal viewing links; covers stay absent until reuse permission exists.
for (const b of records) {
  if (b.publisher === "Көкжиек-Горизонт" && b.medium === "ru") {
    const slug = {
      5: "baysheshek51",
      6: "baysheshek61",
      7: "7-synyp-aza-tili-men-debieti-o-uly-2025",
      8: "bayterek81",
      9:
        b.year === 2026
          ? "aza-tili-men-debieti-9-synyp-o-uly-y-1-b-lim-2026"
          : null,
      10: "tilbayraq101",
      11: "tbr11-1",
    }[b.grade];
    if (slug) {
      b.electronicUrl = "https://expert.study-inn.kz/uchebniki-kaz/" + slug;
      b.publisherScope = "non-kk";
    }
  }
  if (b.id === "216-ru-11-2020-8")
    b.electronicUrl =
      "https://free.atamura.kz/?mbdb_book=11-%D2%9B%D0%B0%D0%B7%D0%B0%D2%9B-%D1%82%D1%96%D0%BB%D1%96-%D0%BC%D0%B5%D0%BD-%D3%99%D0%B4%D0%B5%D0%B1%D0%B8%D0%B5%D1%82%D1%96-1-%D0%B1%D3%A9%D0%BB%D1%96%D0%BC";
}
await writeFile(
  new URL("textbooks.json", dir),
  JSON.stringify(records, null, 2) + "\n",
);
console.log(
  `${records.length} source-listed edition/track records. Contents and lesson availability are separate.`,
);
