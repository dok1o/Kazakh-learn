import { describe, expect, it } from "vitest";
import {
  culturalModules,
  culturalLessons,
  culturalVocabulary,
  culturalModuleSchema,
} from "@/data/cultural-modules";
import { LESSONS, lessonById, vocabById } from "@/data/curriculum";
import { checkTyped } from "@/lib/core";
describe("original independent culture journeys", () => {
  it("has twelve distinct story/grammar/question contexts and complete three-language records", () => {
    expect(culturalModules).toHaveLength(12);
    for (const key of ["id", "place", "answer"] as const)
      expect(culturalModules.every((m) => m[key].length > 0)).toBe(true);
    for (const key of ["story", "grammar", "goal", "question"] as const) {
      expect(new Set(culturalModules.map((m) => m[key].kk)).size).toBe(12);
      for (const m of culturalModules)
        for (const locale of ["kk", "ru", "en"] as const)
          expect(m[key][locale].length).toBeGreaterThan(25);
    }
    expect(
      culturalModuleSchema.safeParse({
        ...culturalModules[0],
        review: "approved",
      }).success,
    ).toBe(false);
    expect(
      culturalModuleSchema.safeParse({
        ...culturalModules[0],
        story: { kk: "тек" },
      }).success,
    ).toBe(false);
  });
  it("registers 36 usable vocabulary entries without replacing old ids or creating enforced sequential prerequisites", () => {
    expect(culturalVocabulary).toHaveLength(36);
    expect(new Set(culturalVocabulary.map((w) => w.id)).size).toBe(36);
    for (const v of culturalVocabulary) {
      expect(vocabById[v.id]).toEqual(v);
      expect(v.meaningKk).toBeTruthy();
      expect(v.meaningKk).not.toBe(v.kz);
    }
    for (const lesson of culturalLessons) {
      expect(lessonById[lesson.id]).toEqual(lesson);
      expect(LESSONS.some((l) => l.id === lesson.id)).toBe(false);
      for (const e of lesson.exercises)
        for (const id of e.vocab) expect(vocabById[id]).toBeDefined();
    }
  });
  it("exposes real graded exercise types without inventing listening or auto-grading open writing", () => {
    const exercises = culturalLessons.flatMap((l) => l.exercises);
    expect(new Set(exercises.map((e) => e.id)).size).toBe(exercises.length);
    for (let i = 0; i < culturalLessons.length; i++) {
      const lesson = culturalLessons[i],
        m = culturalModules[i];
      expect(new Set(lesson.exercises.map((e) => e.type))).toEqual(
        new Set(["teach", "match", "dialogue", "tiles", "type"]),
      );
      const reading = lesson.exercises[0];
      expect(reading.vocab).toEqual([]);
      expect(reading.kz).toBe(m.story.kk);
      const typed = lesson.exercises.find((e) => e.type === "type")!;
      expect(checkTyped(m.answer, typed.accepted!)).toBe(true);
      expect(checkTyped("басқа жауап", typed.accepted!)).toBe(false);
      const dialogue = lesson.exercises.find((e) => e.type === "dialogue")!;
      expect(dialogue.replyOptions![dialogue.replyAnswer!].kz).toBe(
        m.dialogue[1].kk,
      );
      for (const ex of lesson.exercises)
        expect(ex.explainKk?.length).toBeGreaterThan(10);
    }
  });
});
