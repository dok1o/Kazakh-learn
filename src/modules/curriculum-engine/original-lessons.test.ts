import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { originalPacks, originalRows } from "./original-lessons";
import { schoolLessons } from "../education/school-lessons";
import { confirmedTopicSpecs, createFactoryLesson } from "./lesson-factory";
import { exerciseBank } from "./exercise-bank";
describe("77 individually authored expanded school lessons", () => {
  it("has 100 distinct passages, not foundation relabels or title permutations", () => {
    expect(originalRows).toHaveLength(77);
    expect(schoolLessons).toHaveLength(100);
    expect(new Set(schoolLessons.map((l) => l.text)).size).toBe(100);
    expect(new Set(originalPacks.map((p) => p.question.prompt)).size).toBe(77);
    expect(
      new Set(originalPacks.map((p) => p.teaching.editing.answer)).size,
    ).toBe(77);
    expect(new Set(originalPacks.map((p) => p.writingFocus)).size).toBe(77);
    for (const p of originalPacks) {
      expect(p.text.length).toBeGreaterThan(300);
      expect(
        p.text.split(/[.!?]/).filter((s) => s.trim()).length,
      ).toBeGreaterThanOrEqual(6);
      expect(p.vocabulary).toHaveLength(3);
      expect(new Set(p.vocabulary.map(([term]) => term)).size).toBe(3);
      expect(p.teaching.rubric.length).toBeGreaterThanOrEqual(4);
      expect(p.teaching.examples).toContain(p.teaching.editing.answer);
      expect(p.teaching.pitfalls).toContain(p.teaching.editing.explanation);
    }
  });
  it("offers seven independent lessons at every grade and four proposed quarters without inventing official alignment", () => {
    for (let grade = 1; grade <= 11; grade++) {
      const packs = originalPacks.filter((p) => p.grade === grade);
      expect(packs).toHaveLength(7);
      expect(new Set(packs.map((p) => p.teaching.quarter))).toEqual(
        new Set([1, 2, 3, 4]),
      );
      for (const p of packs) {
        const spec = confirmedTopicSpecs.find((s) => s.id === p.id)!;
        expect(spec.origin).toBe("teacher");
        expect(spec.objectiveIds).toEqual([]);
        const lesson = createFactoryLesson(spec);
        expect(lesson.base.teaching?.origin).toBe("original-supplementary");
        expect(lesson.base.questions).toHaveLength(2);
        expect(lesson.base.reviewStatus).toBe("pending-review");
        expect(lesson.aiRequests).toBe(0);
      }
    }
  });
  it("keeps all 1106 saved task records byte-identical and appends154 actual new contextual questions", () => {
    expect(exerciseBank).toHaveLength(1260);
    expect(
      createHash("sha256")
        .update(JSON.stringify(exerciseBank.slice(0, 1106)))
        .digest("hex"),
    ).toBe("68805ee74348850ca44e566ad4e641617a5e14cfbca5cc771dc5a59735616947");
    expect(
      new Set(exerciseBank.map((t) => JSON.stringify([t.prompt, t.answer])))
        .size,
    ).toBe(exerciseBank.length);
    for (const q of exerciseBank.slice(1106))
      expect(q.choices.filter((c) => c === q.answer)).toHaveLength(1);
  });
});
