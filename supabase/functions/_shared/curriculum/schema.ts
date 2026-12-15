import { z } from "zod";
const text = z.string().trim().min(1).max(4000);
export const skillSchema = z.enum([
  "listening",
  "speaking",
  "reading",
  "writing",
  "grammar",
  "vocabulary",
  "mixed",
]);
export const sourceSchema = z
  .object({
    url: z.url().refine((u) => u.startsWith("https://")),
    locator: text,
    checkedAt: z.iso.date(),
    rights: z.enum(["metadata-only", "original", "licensed", "public-domain"]),
  })
  .strict();
export const objectiveSchema = z
  .object({
    id: text,
    text,
    grade: z.number().int().min(1).max(11),
    subject: text,
    source: sourceSchema,
    status: z.enum(["extracted", "verified"]),
  })
  .strict();
export const topicSchema = z
  .object({
    id: text,
    bookId: text,
    number: z.number().int().positive(),
    title: text,
    quarter: z.number().int().min(1).max(4).nullable(),
    section: text,
    part: z.number().int().positive().nullable(),
    pages: z
      .tuple([z.number().int().positive(), z.number().int().positive()])
      .nullable(),
    objectiveIds: z.array(text),
    grammar: z.array(text),
    categories: z.array(text),
    skills: z.array(skillSchema).min(1),
    difficulty: z.number().int().min(1).max(5),
    required: z.array(text),
    recommended: z.array(text),
    related: z.array(text),
    source: sourceSchema,
    status: z.enum(["extracted", "pending-review", "verified"]),
    contentVersion: text,
  })
  .strict()
  .refine((t) => !t.pages || t.pages[0] <= t.pages[1], "Invalid page range");
export const curriculumSchema = z
  .object({
    schemaVersion: z.literal(1),
    id: text,
    version: text,
    bookId: text,
    bookEdition: text,
    coverage: z.enum(["partial", "full-year"]),
    source: sourceSchema,
    topics: z.array(topicSchema),
    objectives: z.array(objectiveSchema),
    review: z
      .object({
        status: z.enum(["pending", "human-approved"]),
        reviewer: text.nullable(),
        at: z.iso.datetime().nullable(),
      })
      .strict(),
  })
  .strict();
export type Topic = z.infer<typeof topicSchema>;
export type Curriculum = z.infer<typeof curriculumSchema>;
export const contextSchema = z
  .object({
    contractVersion: z.literal(1),
    curriculumId: text,
    curriculumVersion: text,
    bookId: text,
    bookEdition: text,
    grade: z.number().int().min(1).max(11),
    subject: text,
    topicId: text,
    topicTitle: text,
    objectiveIds: z.array(text).min(1),
    objectives: z.array(objectiveSchema).min(1),
    grammar: z.array(text),
    difficulty: z.number().int().min(1).max(5),
    gaps: z.array(text),
    knownSkills: z.array(text),
    taskTypes: z.array(skillSchema).min(1),
    culture: text,
    explanationLanguage: z.enum(["kk", "ru", "en"]),
    model: text,
    promptVersion: text,
    sources: z.array(sourceSchema).min(1),
    audience: z.literal("school"),
    variant: z.enum(["base", "personal"]),
  })
  .strict();
export type LessonContext = z.infer<typeof contextSchema>;
export const taskSchema = z
  .object({
    id: text,
    skill: skillSchema,
    question: text,
    choices: z.array(text).max(8),
    answers: z.array(text).min(1),
    explanation: text,
    criteria: text,
    difficulty: z.number().int().min(1).max(5),
  })
  .strict();
export const lessonSchema = z
  .object({
    schemaVersion: z.literal(1),
    topicId: text,
    curriculumVersion: text,
    objectiveIds: z.array(text).min(1),
    title: text,
    introduction: text,
    theory: text,
    grammar: text,
    vocabulary: z
      .array(z.object({ term: text, meaning: text }).strict())
      .min(1),
    examples: z.array(text).min(2),
    listening: z
      .object({
        script: text,
        audioUrl: z.null(),
        mode: z.literal("teacher-read-script"),
      })
      .strict(),
    tasks: z.array(taskSchema).min(5).max(30),
    extraPractice: z.array(taskSchema).min(1).max(10),
    sourceUrls: z.array(z.url()).min(1),
    ageReview: z.literal("pending"),
    methodologyStatus: z.literal("pending-review"),
  })
  .strict();
export type Lesson = z.infer<typeof lessonSchema>;
