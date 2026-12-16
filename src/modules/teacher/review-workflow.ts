import { z } from "zod";
import { draftSchema, type LessonDraft } from "./model";
export const reviewEventSchema = z.object({
  id: z.string(),
  at: z.string().datetime(),
  action: z.enum(["submit", "request-changes", "local-review"]),
  note: z.string().min(1).max(5000),
  snapshot: draftSchema,
});
export const reviewHistorySchema = z.array(reviewEventSchema).max(100);
export type ReviewEvent = z.infer<typeof reviewEventSchema>;
// A local attestation is not verified teacher identity and never grants publication.
export function reviewContent(draft: LessonDraft): string {
  return JSON.stringify({
    title: draft.title,
    grade: draft.grade,
    objectives: draft.objectives,
    blocks: draft.blocks,
  });
}
export function reviewState(draft: LessonDraft, history: ReviewEvent[]) {
  const last = history.filter((e) => e.snapshot.id === draft.id).at(-1);
  if (!last) return "not-submitted";
  if (reviewContent(last.snapshot) !== reviewContent(draft))
    return "changed-since-review";
  return last.action === "local-review"
    ? "locally-reviewed-not-published"
    : last.action === "submit"
      ? "awaiting-review"
      : "changes-requested";
}
export function addReviewEvent(
  draft: LessonDraft,
  history: ReviewEvent[],
  action: ReviewEvent["action"],
  note: string,
): ReviewEvent[] {
  draftSchema.parse(draft);
  if (!note.trim())
    throw Error("Пікір қажет / Нужен комментарий / A comment is required");
  const state = reviewState(draft, history);
  if (
    action !== "submit" &&
    !["awaiting-review", "changes-requested"].includes(state)
  )
    throw Error(
      "Алдымен осы нұсқаны тексеруге жіберіңіз / Submit the current version first",
    );
  return reviewHistorySchema.parse([
    ...history,
    {
      id: crypto.randomUUID(),
      at: new Date().toISOString(),
      action,
      note: note.trim(),
      snapshot: structuredClone(draft),
    },
  ]);
}
export function reviewMarkdown(
  draft: LessonDraft,
  history: ReviewEvent[],
): string {
  const lines = [
    `# ${draft.title}`,
    `Revision ${draft.revision} · Grade ${draft.grade}`,
    `Local status: ${reviewState(draft, history)}`,
    "NOT a verified approval or publication. No learner data should be included.",
    "## Objectives",
    draft.objectives,
  ];
  for (const [i, b] of draft.blocks.entries())
    lines.push(
      `## ${i + 1}. ${b.title} (${b.kind})`,
      b.text,
      `Answer key: ${b.accepted.join(" / ") || "Open response, human review required"}`,
      `Explanation: ${b.explanation}`,
    );
  lines.push(
    "## Reviewer checklist",
    "- [ ] Kazakh language and naturalness",
    "- [ ] Objective/content alignment",
    "- [ ] Age suitability and safety",
    "- [ ] Answers, ambiguity and feedback",
    "- [ ] Sources and permissions",
    "- [ ] Audio is present for listening tasks",
    "## Version-specific comments",
  );
  for (const e of history.filter((e) => e.snapshot.id === draft.id))
    lines.push(
      `### ${e.at} · revision ${e.snapshot.revision} · ${e.action}`,
      e.note,
    );
  return lines.join("\n\n") + "\n";
}
