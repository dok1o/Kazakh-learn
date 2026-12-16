import { describe, it, expect } from "vitest";
import {
  schoolLessons,
  schoolLessonSchema,
  normalizeSchoolAnswer,
  tilBayraqEdition,
} from "./school-lessons";
import { schoolScript, exerciseSchema, schoolLexicon } from "./school-script";
import objectives from "@/data/education/objectives.json";
describe("real school learning content", () => {
  it("validates original lessons and known official objectives", () => {
    expect(schoolLessons.length).toBeGreaterThanOrEqual(4);
    expect(new Set(schoolLessons.map((l) => l.id)).size).toBe(
      schoolLessons.length,
    );
    for (const l of schoolLessons) {
      expect(schoolLessonSchema.safeParse(l).success).toBe(true);
      for (const id of l.objectiveIds)
        expect(objectives.some((o) => o.id === id)).toBe(true);
      for (const q of l.questions) expect(q.choices).toContain(q.answer);
    }
    expect(new Set(schoolLessons.map((l) => l.part))).toEqual(new Set([1, 2]));
  });
  it("does not invent topic 25 or erase part identity", () => {
    expect(schoolLessons.some((l) => l.numbers.includes(25))).toBe(false);
    expect(
      schoolLessons.filter((l) => l.bookId === tilBayraqEdition.bookId && l.numbers.includes(1)),
    ).toHaveLength(2);
    expect(schoolLessons.find(l => l.id === "arman11-stem-founders")?.bookId).not.toBe(tilBayraqEdition.bookId);
    expect(tilBayraqEdition.parts.map((p) => p.isbn)).toEqual([
      "978-601-7817-33-6",
      "978-601-7817-35-0",
    ]);
  });
  it("produces valid, reproducible constrained variants with changing case targets", () => {
    const signatures = new Set();
    for (let seed = 0; seed < 96; seed++) {
      const tasks = schoolScript(seed);
      expect(tasks).toEqual(schoolScript(seed));
      expect(tasks).toHaveLength(8);
      for (const t of tasks) {
        expect(exerciseSchema.safeParse(t).success).toBe(true);
        expect(t.choices).toContain(t.answer);
        expect(new Set(t.choices).size).toBe(t.choices.length);
      }
      signatures.add(JSON.stringify(tasks.map((t) => [t.prompt, t.answer])));
    }
    expect(signatures.size).toBe(96);
    expect(schoolLexicon.find((w) => w.word === "өзен")?.abl).toBe("өзеннен");
  });
  it("preserves Kazakh letters in answer normalization", () => {
    expect(normalizeSchoolAnswer("  КӨЛДЕ. ")).toBe("көлде");
    expect(normalizeSchoolAnswer("көлде")).not.toBe(
      normalizeSchoolAnswer("колде"),
    );
  });
});
