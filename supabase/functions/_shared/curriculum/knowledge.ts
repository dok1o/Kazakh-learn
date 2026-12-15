import { z } from "zod";
export const attemptSchema = z
  .object({
    id: z.string().min(1),
    assessmentId: z.string().min(1),
    skillId: z.string().min(1),
    at: z.iso.datetime(),
    correct: z.boolean(),
    difficulty: z.number().int().min(1).max(5),
    errorType: z.string().nullable(),
    independent: z.boolean(),
  })
  .strict();
export type Attempt = z.infer<typeof attemptSchema>;
export const knowledgeSchema = z
  .object({
    attempts: z.array(attemptSchema),
    previouslyStudied: z.array(z.string()),
    teacherReview: z.array(z.string()),
  })
  .strict();
export type Knowledge = z.infer<typeof knowledgeSchema>;
export const emptyKnowledge: Knowledge = {
  attempts: [],
  previouslyStudied: [],
  teacherReview: [],
};
export function recordAttempt(k: Knowledge, input: Attempt): Knowledge {
  const a = attemptSchema.parse(input);
  if (k.attempts.some((t) => t.id === a.id)) return k;
  return { ...k, attempts: [...k.attempts, a] };
}
export function skillState(k: Knowledge, skillId: string, now: string) {
  const attempts = k.attempts
    .filter((a) => a.skillId === skillId && a.at <= now && a.independent)
    .sort((a, b) => a.at.localeCompare(b.at));
  // Retries on one assessment are not independent demonstrations. Keep first result.
  const unique = [
    ...new Map(
      [...attempts].reverse().map((a) => [a.assessmentId, a]),
    ).values(),
  ].sort((a, b) => a.at.localeCompare(b.at));
  const recent = unique.slice(-5),
    success = recent.filter((a) => a.correct),
    last = recent.at(-1);
  const days = last ? (Date.parse(now) - Date.parse(last.at)) / 86400000 : null;
  const span = success.length
    ? (Date.parse(success.at(-1)!.at) - Date.parse(success[0].at)) / 86400000
    : 0;
  const stable =
    recent.length >= 3 &&
    success.length >= 3 &&
    recent.slice(-3).every((a) => a.correct) &&
    span >= 2 &&
    success.some((a) => a.difficulty >= 3);
  const interval = stable ? 14 : success.length >= 2 ? 3 : 1;
  const due = days !== null && days >= interval;
  const status =
    k.teacherReview.includes(skillId) || (last && !last.correct) || due
      ? "Needs Review"
      : stable
        ? "Demonstrated Mastery"
        : recent.length
          ? "Developing"
          : k.previouslyStudied.includes(skillId)
            ? "Previously Studied"
            : "Unknown";
  return {
    status,
    successes: success.length,
    independentAttempts: unique.length,
    lastReviewed: last?.at ?? null,
    stability: stable ? "stable" : "insufficient-evidence",
    due,
    intervalDays: interval,
    errors: recent
      .filter((a) => !a.correct)
      .map((a) => a.errorType ?? "unspecified"),
  };
}
