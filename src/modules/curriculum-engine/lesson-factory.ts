import { z } from "zod";
import { contentPacks } from "./content-packs.ts";
import {
  schoolLessons,
  schoolLessonSchema,
} from "../education/school-lessons.ts";
import { knowledgeBase, knowledgeGraph } from "./knowledge-base.ts";
import {
  factoryTaskSchema,
  targetedPractice,
  exerciseBank,
} from "./exercise-bank.ts";
export const FACTORY_VERSION = "factory-1.0.0";
export const topicSpecSchema = z.object({
  id: z.string().min(1).max(100),
  bookId: z.string().min(1),
  grade: z.number().int().min(1).max(11),
  subject: z.string().min(1),
  title: z.string().min(2).max(500),
  origin: z.enum(["textbook", "official-program", "private", "teacher"]),
  objectiveIds: z.array(z.string()),
  knowledgeIds: z.array(z.string()),
  difficulty: z.number().int().min(1).max(5),
  skills: z.array(z.enum(["reading", "writing", "speaking", "grammar"])).min(1),
  prerequisites: z.array(z.string()),
  interfaceLanguage: z.enum(["kk", "ru", "en"]),
  source: z.string().url(),
  quarter: z.number().int().min(1).max(4).nullable(),
  baseLessonId: z.string(),
});
export type TopicSpec = z.infer<typeof topicSpecSchema>;
const topicKnowledge: Record<string, string[]> = {
  "tb11-p1-1": ["homonyms", "fact-opinion", "public-speaking", "spelling"],
  "tb11-p1-3": ["homonyms", "argument-writing", "cultural-dialogue"],
  "tb11-p1-5": ["homonyms", "argument-writing", "fact-opinion"],
  "tb11-p2-1": ["converb", "fact-opinion", "public-speaking"],
  "tb11-p2-3": ["converb", "argument-writing", "fact-opinion"],
  "tb11-p2-5": ["converb", "fact-opinion", "argument-writing"],
  "bs6-p1-family": ["nouns", "cultural-dialogue", "sentence"],
  "bs6-p2-career": ["pronouns", "sentence", "cultural-dialogue"],
};
export const confirmedTopicSpecs: TopicSpec[] = schoolLessons.map((l) =>
  topicSpecSchema.parse({
    id: l.id,
    bookId: l.bookId,
    grade: l.grade,
    subject: l.subject,
    title: l.title,
    origin: l.teaching
      ? "teacher"
      : l.bookId === "399-annex84-11-nonkk"
        ? "official-program"
        : "textbook",
    objectiveIds: l.objectiveIds,
    knowledgeIds:
      topicKnowledge[l.id] ??
      contentPacks.find((p) => p.id === l.id)?.knowledgeIds ??
      [],
    difficulty: l.teaching
      ? Math.min(4, Math.ceil(l.grade / 3))
      : l.grade === 11
        ? 3
        : 2,
    skills: l.skills,
    prerequisites: [],
    interfaceLanguage: "ru",
    source: l.source,
    quarter: l.teaching?.quarter ?? null,
    baseLessonId: l.id,
  }),
);
export const factoryLessonSchema = z.object({
  version: z.literal(FACTORY_VERSION),
  topic: topicSpecSchema,
  base: schoolLessonSchema,
  explanations: z.array(
    z.object({
      knowledgeId: z.string(),
      text: z.string(),
      examples: z.array(z.string()),
      limitations: z.array(z.string()),
    }),
  ),
  practice: z.array(factoryTaskSchema),
  review: z.array(z.string()),
  criteria: z.array(z.string()).min(3),
  prerequisites: z.array(z.string()),
  completeness: z.literal("prepared-text-lesson-no-audio"),
  methodicalStatus: z.literal("pending-review"),
  aiRequests: z.literal(0),
  fingerprint: z.string(),
});
export type FactoryLesson = z.infer<typeof factoryLessonSchema>;
// Browser/CLI-stable content fingerprint, not a security signature or human approval token.
export function fingerprint(value: unknown) {
  const s = JSON.stringify(value);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}
export function factoryInputFingerprint(input: TopicSpec) {
  return fingerprint([
    FACTORY_VERSION,
    input,
    schoolLessons.find((l) => l.id === input.baseLessonId),
    knowledgeBase,
    exerciseBank,
  ]);
}
export function createFactoryLesson(input: unknown): FactoryLesson {
  const topic = topicSpecSchema.parse(input);
  const base = schoolLessons.find((l) => l.id === topic.baseLessonId);
  if (!base || base.grade !== topic.grade)
    throw Error(
      "No sufficient original age-matched passage; AI or editorial content required",
    );
  // Unknown/private titles cannot borrow an unrelated text by supplying a base ID.
  if (topic.title !== base.title)
    throw Error(
      "Unconfirmed title alignment: choose a suggested confirmed topic explicitly",
    );
  if (topic.origin === "textbook" && base.bookId !== topic.bookId)
    throw Error("Edition identity mismatch");
  if (topic.objectiveIds.some((id) => !base.objectiveIds.includes(id)))
    throw Error("Unconfirmed objective alignment");
  if (!topic.knowledgeIds.length) throw Error("Knowledge mapping required");
  if (topic.subject !== base.subject) throw Error("Subject mismatch");
  const allowed =
    topicKnowledge[base.id] ??
    contentPacks.find((p) => p.id === base.id)?.knowledgeIds ??
    [];
  if (topic.knowledgeIds.some((id) => !allowed.includes(id)))
    throw Error("Unconfirmed knowledge alignment");
  const ids = [...new Set([...topic.knowledgeIds, ...topic.prerequisites])];
  const all = knowledgeGraph.prerequisites(ids);
  const units = all.map((id) => {
    const unit = knowledgeBase.find((u) => u.id === id);
    if (!unit) throw Error("Unknown knowledge unit");
    return unit;
  });
  const lesson = factoryLessonSchema.parse({
    version: FACTORY_VERSION,
    topic,
    base,
    explanations: units.map((u) => ({
      knowledgeId: u.id,
      text: u.explanation,
      examples: u.examples,
      limitations: [...u.constraints, ...u.exceptions],
    })),
    practice: targetedPractice(all, 0, 8),
    review: units.map((u) => `${u.label}: ${u.examples[0]}`),
    criteria: [
      "Мәтіннен дәлел келтіру",
      "Тезис пен түсінікті құрылым",
      "Тілдік үлгіні орынды қолдану",
      "Өзге көзқарасты құрметтеу",
    ],
    prerequisites: all.filter((id) => !topic.knowledgeIds.includes(id)),
    completeness: "prepared-text-lesson-no-audio",
    methodicalStatus: "pending-review",
    aiRequests: 0,
    fingerprint: factoryInputFingerprint(topic),
  });
  for (const q of [...lesson.base.questions, ...lesson.practice])
    if (
      !q.choices.includes(q.answer) ||
      new Set(q.choices).size !== q.choices.length
    )
      throw Error("Invalid answer or duplicate choices");
  if (
    base.dialogue.length < 2 ||
    base.vocabulary.length < 3 ||
    !base.writing ||
    !base.speaking
  )
    throw Error("Incomplete lesson");
  return lesson;
}
const memory = new Map<string, FactoryLesson>();
export function cachedFactoryLesson(spec: TopicSpec) {
  const key = factoryInputFingerprint(spec);
  const cached = memory.get(key);
  if (cached) return structuredClone(cached);
  const lesson = createFactoryLesson(spec);
  if (memory.size >= 100) memory.delete(memory.keys().next().value!);
  memory.set(key, lesson);
  return structuredClone(lesson);
}
const normalize = (s: string) =>
  s
    .normalize("NFC")
    .toLocaleLowerCase("kk")
    .replace(/[«»"?!.—–-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const aliases: Record<string, string> = {
  экотуризм: "tb11-p2-5",
  "экотуризм қазақстан": "tb11-p2-5",
  "әлеуметтік теңсіздік": "tb11-p1-1",
  омонимдер: "tb11-p1-1",
  "отбасы құндылық": "tb11-p1-3",
  "туризм түрлері": "tb11-p2-3",
  есімдіктер: "bs6-p2-career",
  "деректі және дерексіз зат есімдер": "bs6-p1-family",
};
export function resolvePersonalTopic(
  title: string,
  grade: number,
  subject: string,
) {
  const candidates = confirmedTopicSpecs.filter(
    (t) => t.grade === grade && t.subject === subject,
  );
  const n = normalize(title);
  const match = candidates.find(
    (t) => normalize(t.title) === n || aliases[n] === t.id,
  );
  return {
    match: match ? { ...match, origin: "private" as const } : null,
    suggestions: candidates.map((t) => ({ id: t.id, title: t.title })),
    reason: match
      ? "Exact title or curated alias; alignment remains pending review"
      : "Insufficient confirmed content for this topic. A numbered topic alone is not a title.",
  };
}

export const programUnitLessonIds: Record<string, string> = {
  "g11-u01": "tb11-p1-1",
  "g11-u07": "tb11-p2-5",
  ...Object.fromEntries(
    contentPacks
      .filter((p) => p.bookId === "399-annex84-11-nonkk")
      .map((p) => [p.id.replace("program11-", ""), p.id]),
  ),
};

// Basic explicit-instruction lessons are a separate product from textbook passage
// lessons. They do not imply an age/grade mapping, a new passage or official approval.
export function createFoundationLesson(id: string) {
  const unit = knowledgeBase.find((u) => u.id === id);
  const practice = exerciseBank.filter(
    (t) => t.knowledgeId === id && t.type !== "comprehension",
  );
  if (!unit || !practice.length)
    throw Error("No executable foundation material");
  return {
    id: `foundation:${id}`,
    origin: "original-foundation" as const,
    unit: structuredClone(unit),
    practice: structuredClone(practice.slice(0, 8)),
    writing: `«${unit.label}»: ${unit.examples[0]} үлгісіне сүйеніп, басқа мазмұндағы екі мысал құрастыр. Таңдаған тұлғаңды не құрылымыңды түсіндір.`,
    speaking: `«${unit.label}» ұғымын серіктесіңе түсіндір. ${unit.examples[0]} үлгісін талдап, бір нақтылау сұрағына жауап бер.`,
    criteria: [
      "Ұғымды өз сөзімен дұрыс түсіндіру",
      "Мысалды қамту шегіне сай талдау",
      "Қатенің себебін түсіндіру",
    ],
    methodicalStatus: "pending-review" as const,
    audioStatus: "not-listening-assessment" as const,
    fingerprint: fingerprint([FACTORY_VERSION, unit, practice]),
  };
}

export function foundationReviewMarkdown(id: string): string {
  const l = createFoundationLesson(id);
  return [
    `# ${l.unit.label}`,
    `ID: ${l.id} · ${l.fingerprint} · pending-review`,
    "Авторлық қысқа сабақ / Compact original foundation material. No verified grade alignment or listening assessment. Not methodically approved.",
    "## Мақсат",
    ...l.unit.learningGoals,
    "## Түсіндіру",
    l.unit.explanation,
    "## Үлгі",
    ...l.unit.examples,
    "## Қамту шегі",
    ...l.unit.constraints,
    ...l.unit.exceptions,
    "## Қателер",
    ...l.unit.typicalErrors,
    "## Тапсырмалар және жауап кілті",
    ...l.practice.map(
      (q) =>
        `${q.prompt}\n${q.choices.map((c) => `- ${c}`).join("\n")}\nAnswer: ${q.answer}\n${q.explanation}`,
    ),
    "## Жазылым",
    l.writing,
    "## Айтылым",
    l.speaking,
    "## Бағалау өлшемдері",
    ...l.criteria,
    "## Дерек негізі",
    ...l.unit.sources.map((s) => `${s.url}\n${s.scope}`),
    "## Мұғалімнің тексеруі / Reviewer checklist",
    "- [ ] Language and naturalness\n- [ ] Source verification\n- [ ] Age/grade suitability\n- [ ] Goals, examples and answers\n- [ ] Exceptions and scope\n\nComments:\n\nReviewer/date (external human review required):\n",
  ].join("\n\n");
}
