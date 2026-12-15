import { z } from "zod";

export const attemptSchema = z.object({
  id: z.string(),
  sessionId: z.string(),
  exerciseId: z.string(),
  elementId: z.string().default("answer"),
  attempt: z.number().int().positive(),
  outcome: z.enum(["correct", "incorrect", "skipped", "exposure"]),
  vocab: z.array(z.string()),
  skill: z.string(),
  at: z.number().finite(),
});
export type AttemptEvent = z.infer<typeof attemptSchema>;
export function appendAttempt(
  events: AttemptEvent[],
  event: AttemptEvent,
): AttemptEvent[] {
  const parsed = attemptSchema.parse(event);
  return events.some(
    (e) =>
      e.id === parsed.id ||
      (e.sessionId === parsed.sessionId &&
        e.exerciseId === parsed.exerciseId &&
        e.elementId === parsed.elementId &&
        e.attempt === parsed.attempt),
  )
    ? events
    : [...events, parsed];
}
/** First attempts only, one independently graded unit per matching pair. No data != 100%. */
export function summarize(events: AttemptEvent[]) {
  const unique = events.reduce(appendAttempt, [] as AttemptEvent[]);
  const first = new Map<string, AttemptEvent>();
  for (const e of [...unique].sort((a, b) => a.attempt - b.attempt)) {
    const key = `${e.sessionId}/${e.exerciseId}/${e.elementId}`;
    if (!first.has(key)) first.set(key, e);
  }
  const units = [...first.values()];
  const graded = units.filter(
    (e) => e.outcome === "correct" || e.outcome === "incorrect",
  );
  const correct = graded.filter((e) => e.outcome === "correct").length;
  return {
    graded: graded.length,
    correct,
    skipped: units.filter((e) => e.outcome === "skipped").length,
    accuracy: graded.length ? (correct / graded.length) * 100 : null,
    mistakes: [
      ...new Set(
        graded.filter((e) => e.outcome === "incorrect").flatMap((e) => e.vocab),
      ),
    ],
  };
}
export function assessmentEvents(
  sessionId: string,
  exerciseId: string,
  type: string,
  vocab: string[],
  correct: boolean,
  missed: Set<string>,
  pairs?: string[],
): AttemptEvent[] {
  return (type === "match" ? (pairs ?? []) : ["answer"]).map((elementId) => ({
    id: `${sessionId}/${exerciseId}/${elementId}/1`,
    sessionId,
    exerciseId,
    elementId,
    attempt: 1,
    outcome:
      type === "teach" || type === "repeat"
        ? "exposure"
        : (type === "match" ? !missed.has(elementId) : correct)
          ? "correct"
          : "incorrect",
    vocab: type === "match" ? [elementId] : vocab,
    skill: type,
    at: Date.now(),
  }));
}
