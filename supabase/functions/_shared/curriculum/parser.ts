import { curriculumSchema, type Curriculum } from "./schema.ts";
export function parseCurriculum(input: unknown): Curriculum {
  const c = curriculumSchema.parse(input);
  const unique = (ids: string[], label: string) => {
    if (new Set(ids).size !== ids.length) throw Error(`Duplicate ${label}`);
  };
  unique(
    c.topics.map((t) => t.id),
    "topics",
  );
  unique(
    c.topics.map((t) => String(t.number)),
    "topic numbers",
  );
  unique(
    c.objectives.map((o) => o.id),
    "objectives",
  );
  for (const t of c.topics) {
    unique(t.objectiveIds, "topic objectives");
    unique(t.skills, "topic skills");
    unique(t.required, "required dependencies");
    unique(t.recommended, "recommended dependencies");
    if (t.bookId !== c.bookId) throw Error("Cross-book topic");
    for (const id of t.objectiveIds)
      if (!c.objectives.some((o) => o.id === id))
        throw Error("Unknown objective");
    for (const id of t.related)
      if (!c.topics.some((o) => o.id === id))
        throw Error("Unknown related topic");
  }
  if (
    c.review.status === "human-approved" &&
    (!c.review.reviewer ||
      !c.review.at ||
      !c.topics.length ||
      c.topics.some((t) => t.status !== "verified" || !t.objectiveIds.length) ||
      c.objectives.some((o) => o.status !== "verified"))
  )
    throw Error("Incomplete human review");
  return c;
}
export function annualStructure(c: Curriculum) {
  return [1, 2, 3, 4, null].map((quarter) => ({
    quarter,
    sections: [
      ...new Set(
        c.topics.filter((t) => t.quarter === quarter).map((t) => t.section),
      ),
    ].map((section) => ({
      section,
      topics: c.topics
        .filter((t) => t.quarter === quarter && t.section === section)
        .sort((a, b) => a.number - b.number),
    })),
  }));
}
