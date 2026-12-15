import { readFile, writeFile } from "node:fs/promises";
import { parseCurriculum } from "../supabase/functions/_shared/curriculum/parser.ts";
import {
  curriculumSchema,
  contextSchema,
  lessonSchema,
} from "../supabase/functions/_shared/curriculum/schema.ts";
const path = process.argv.find((a) => a.startsWith("--input="))?.slice(8);
if (path) {
  const c = parseCurriculum(JSON.parse(await readFile(path, "utf8")));
  console.log(
    `${c.id}@${c.version}: ${c.topics.length} topics; review=${c.review.status}. Not automatically published.`,
  );
}
if (process.argv.includes("--export-schemas"))
  for (const [name, schema] of Object.entries({
    curriculum: curriculumSchema,
    context: contextSchema,
    lesson: lessonSchema,
  }))
    await writeFile(
      `data/curriculum/${name}.schema.json`,
      JSON.stringify(schema.toJSONSchema(), null, 2) + "\n",
    );
const publications = JSON.parse(
  await readFile("data/curriculum/publications.json", "utf8"),
);
for (const input of publications) {
  const c = parseCurriculum(input);
  if (c.review.status !== "human-approved")
    throw Error("Unreviewed publication");
}
console.log(
  `${publications.length} published verified textbook structures. No implied completeness.`,
);
