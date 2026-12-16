import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { knowledgeBase, knowledgeGraph } from "./knowledge-base";
import { exerciseBank, nounForms, targetedPractice } from "./exercise-bank";
import { createFoundationLesson } from "./lesson-factory";

describe("educational population integrity", () => {
  it("contains distinct explanations and closed paradigms, not duplicate identities", () => {
    expect(knowledgeBase.length).toBeGreaterThanOrEqual(100);
    expect(exerciseBank.length).toBeGreaterThanOrEqual(1000);
    expect(new Set(nounForms.map((r) => r[0])).size).toBe(nounForms.length);
    expect(new Set(knowledgeBase.map((u) => u.explanation)).size).toBe(
      knowledgeBase.length,
    );
    for (const u of knowledgeBase) {
      expect(u.learningGoals.length).toBeGreaterThan(0);
      expect(u.acceptableForms.length).toBeGreaterThan(0);
      expect(knowledgeGraph.prerequisites([u.id])).toContain(u.id);
    }
  });
  it("all available foundation lessons are independent, executable, and never audio mastery", () => {
    for (const u of knowledgeBase.filter((u) =>
      exerciseBank.some(
        (q) => q.knowledgeId === u.id && q.type !== "comprehension",
      ),
    )) {
      const l = createFoundationLesson(u.id);
      expect(l.practice.length).toBeGreaterThan(0);
      expect(l.practice.every((q) => q.knowledgeId === u.id)).toBe(true);
      expect(l.audioStatus).toBe("not-listening-assessment");
      expect(l.methodicalStatus).toBe("pending-review");
    }
  });
  it("property: any seed yields a bounded deterministic nonduplicated targeted set", () => {
    fc.assert(
      fc.property(
        fc.integer(),
        fc.constantFrom(...knowledgeBase.map((u) => u.id)),
        fc.integer({ min: 0, max: 30 }),
        (seed, id, count) => {
          const a = targetedPractice([id], seed, count);
          expect(a).toEqual(targetedPractice([id], seed, count));
          expect(a.length).toBeLessThanOrEqual(count);
          expect(new Set(a.map((q) => q.id)).size).toBe(a.length);
          expect(a.every((q) => q.knowledgeId === id)).toBe(true);
        },
      ),
      { numRuns: 500, seed: 20261020 },
    );
  });
  it("property: every explicit noun has eight distinct keyed tasks and no accidental wrong alternatives", () => {
    fc.assert(
      fc.property(fc.constantFrom(...nounForms), (r) => {
        expect(r).toHaveLength(9);
        expect(new Set(r).size).toBe(9);
        const q = exerciseBank.filter(
          (q) =>
            q.prompt.includes(`«${r[0]}»`) ||
            q.prompt.includes(`«менің ${r[0]}...`),
        );
        expect(q.length).toBeGreaterThanOrEqual(8);
        for (const t of q)
          expect(t.choices.filter((c) => c === t.answer)).toHaveLength(1);
      }),
      { numRuns: 500, seed: 20261021 },
    );
    const checks: Record<string, string> = {
      қонақ: "қонағым",
      әріп: "әрпім",
      өрік: "өрігім",
      жауап: "жауабым",
      көлік: "көлігім",
    };
    for (const [word, form] of Object.entries(checks))
      expect(nounForms.find((r) => r[0] === word)?.[2]).toBe(form);
  });
});
