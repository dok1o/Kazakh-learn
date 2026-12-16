import { schoolLessons } from "../education/school-lessons";
import { describe, expect, it } from "vitest";
import {
  draftSchema,
  emptyDraft,
  draftToExercises,
  validateDocument,
  schoolLessonToDraft,
} from "./model";
import {
  schoolPlanSchema,
  initialPlan,
  createSkillTasks,
} from "@/modules/education/model";
describe("teacher lesson contracts", () => {
  it("validates a local lesson and never grades exposure as a correct response", () => {
    const draft = emptyDraft();
    expect(draftSchema.safeParse(draft).success).toBe(true);
    expect(draftToExercises(draft)[0].type).toBe("teach");
    draft.blocks[0].accepted = ["Сәлем!"];
    expect(draftToExercises(draft)[0].type).toBe("type");
  });
  it("rejects out of range grade, duplicate IDs and missing objective", () => {
    const d = emptyDraft();
    expect(draftSchema.safeParse({ ...d, grade: 12 }).success).toBe(false);
    expect(draftSchema.safeParse({ ...d, objectives: "" }).success).toBe(false);
    expect(
      draftSchema.safeParse({ ...d, blocks: [d.blocks[0], d.blocks[0]] })
        .success,
    ).toBe(false);
  });
  it("rejects oversized files and unsupported formats before reading", () => {
    expect(validateDocument("plan.pdf", 10)).not.toBeNull();
    expect(validateDocument("plan.txt", 200001)).not.toBeNull();
    expect(validateDocument("plan.TXT", 200000)).toBeNull();
  });
  it("supports grade preferences but does not invent a textbook", () => {
    expect(initialPlan.textbook).toBe("");
    expect(
      schoolPlanSchema.safeParse({ ...initialPlan, topic: "Алматы" }).success,
    ).toBe(true);
    expect(
      schoolPlanSchema.safeParse({ ...initialPlan, grade: 0 }).success,
    ).toBe(false);
    expect(new Set(createSkillTasks("Алматы").map((t) => t.skill)).size).toBe(
      4,
    );
  });
});

it("all100original lessons become independent editable drafts without listening or approval inflation", () => {
  for (const lesson of schoolLessons) {
    const before = JSON.stringify(lesson),
      a = schoolLessonToDraft(lesson),
      b = schoolLessonToDraft(lesson);
    expect(draftSchema.safeParse(a).success).toBe(true);
    expect(a.id).not.toBe(b.id);
    expect(a.status).toBe("draft");
    expect(a.blocks.some((x) => x.kind === "listening")).toBe(false);
    expect(a.blocks.find((x) => x.title === "Оқылым")?.text).toBe(lesson.text);
    expect(
      a.blocks.some((x) => x.kind === "writing" && !x.accepted.length),
    ).toBe(true);
    expect(a.blocks.some((x) => x.kind === "speaking")).toBe(true);
    expect(JSON.stringify(lesson)).toBe(before);
  }
});
