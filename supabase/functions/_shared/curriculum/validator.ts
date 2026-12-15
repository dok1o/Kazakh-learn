import { lessonSchema, type LessonContext, type Lesson } from "./schema.ts";
export function validateContent(input: unknown, c: LessonContext): Lesson {
  const l = lessonSchema.parse(input),
    same = (a: string[], b: string[]) =>
      JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
  if (
    l.topicId !== c.topicId ||
    l.curriculumVersion !== c.curriculumVersion ||
    !same(l.objectiveIds, c.objectiveIds)
  )
    throw Error("Context mismatch");
  if (l.title !== c.topicTitle) throw Error("Topic title mismatch");
  const tasks = [...l.tasks, ...l.extraPractice];
  if (new Set(tasks.map((t) => t.id)).size !== tasks.length)
    throw Error("Duplicate task IDs");
  if (c.taskTypes.some((s) => !l.tasks.some((t) => t.skill === s)))
    throw Error("Missing required skill");
  const norm = (s: string) => s.normalize("NFKC").trim().toLocaleLowerCase();
  for (const t of tasks) {
    if (new Set(t.choices.map(norm)).size !== t.choices.length)
      throw Error("Duplicate choices");
    if (t.choices.length && t.answers.some((a) => !t.choices.includes(a)))
      throw Error("Answer not in choices");
    if (t.difficulty > c.difficulty + 1)
      throw Error("Difficulty exceeds context");
  }
  for (let i = 1; i < l.tasks.length; i++)
    if (l.tasks[i].difficulty < l.tasks[i - 1].difficulty)
      throw Error("Non-progressive difficulty");
  const urls = new Set(c.sources.map((s) => s.url));
  if (l.sourceUrls.some((u) => !urls.has(u)))
    throw Error("Untrusted source URL");
  // Conservative technical flag, not an age-suitability or methodological verdict.
  if (
    /(?:\b(?:porn|suicide instructions)\b|порнограф)/i.test(JSON.stringify(l))
  )
    throw Error("Safety review required");
  return l;
}
