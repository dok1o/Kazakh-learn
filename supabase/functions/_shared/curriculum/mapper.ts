import {
  contextSchema,
  type Curriculum,
  type LessonContext,
} from "./schema.ts";
import type { Book } from "./registry.ts";
export function mapContext(
  c: Curriculum,
  book: Book,
  topicId: string,
  options: {
    language: "kk" | "ru" | "en";
    model: string;
    promptVersion: string;
    gaps?: string[];
    knownSkills?: string[];
    personal?: boolean;
  },
): LessonContext {
  const topic = c.topics.find((t) => t.id === topicId);
  if (c.bookId !== book.id || !topic)
    throw Error("Topic does not belong to this textbook");
  if (
    c.review.status !== "human-approved" ||
    !c.review.reviewer ||
    !c.review.at ||
    topic.status !== "verified"
  )
    throw Error("Verified curriculum required");
  const objectives = topic.objectiveIds.map((id) =>
    c.objectives.find((o) => o.id === id),
  );
  if (
    !objectives.length ||
    objectives.some(
      (o) =>
        !o ||
        o.status !== "verified" ||
        o.grade !== book.grade ||
        o.subject !== book.subject,
    )
  )
    throw Error("Confirmed matching objectives required");
  const personal = options.personal ?? false;
  const allowed = new Set([
    ...topic.grammar,
    ...topic.required,
    ...topic.recommended,
    ...topic.objectiveIds,
  ]);
  if (
    personal &&
    [...(options.gaps ?? []), ...(options.knownSkills ?? [])].some(
      (id) => !allowed.has(id),
    )
  )
    throw Error("Only known educational IDs allowed; no personal text");
  return contextSchema.parse({
    contractVersion: 1,
    curriculumId: c.id,
    curriculumVersion: c.version,
    bookId: book.id,
    bookEdition: c.bookEdition,
    grade: book.grade,
    subject: book.subject,
    topicId,
    topicTitle: topic.title,
    objectiveIds: topic.objectiveIds,
    objectives,
    grammar: topic.grammar,
    difficulty: topic.difficulty,
    gaps: personal ? (options.gaps ?? []) : [],
    knownSkills: personal ? (options.knownSkills ?? []) : [],
    taskTypes: [
      "listening",
      "speaking",
      "reading",
      "writing",
      "grammar",
      "mixed",
    ],
    culture:
      "Original age-appropriate Kazakhstan contexts; no invented historical facts or textbook quotations.",
    explanationLanguage: options.language,
    model: options.model,
    promptVersion: options.promptVersion,
    sources: [topic.source, ...objectives.map((o) => o!.source)],
    audience: "school",
    variant: personal ? "personal" : "base",
  });
}
