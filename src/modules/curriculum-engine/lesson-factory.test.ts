import { describe, it, expect } from "vitest";
import {
  confirmedTopicSpecs,
  programUnitLessonIds,
  createFactoryLesson,
  cachedFactoryLesson,
  resolvePersonalTopic,
  factoryInputFingerprint,
} from "./lesson-factory";
import { knowledgeBase, knowledgeGraph, categories } from "./knowledge-base";
import {
  exerciseBank,
  factoryTaskSchema,
  targetedPractice,
  nounForms,
  verbForms,
} from "./exercise-bank";
import programRoute from "@/data/education/route-11.json";
describe("shared educational factory", () => {
  it("has an executable mapping for each official program unit", () => {
    for (const unit of programRoute.units) {
      const topic = confirmedTopicSpecs.find(
        (t) => t.id === programUnitLessonIds[unit.id],
      );
      expect(topic).toBeDefined();
      expect(createFactoryLesson(topic!).base.text.length).toBeGreaterThan(300);
    }
  });
  it("actually assembles all sufficiently sourced topics and preserves provenance", () => {
    for (const topic of confirmedTopicSpecs) {
      const l = createFactoryLesson(topic);
      expect(l.base.grade).toBe(topic.grade);
      expect(l.base.text.length).toBeGreaterThan(300);
      expect(l.methodicalStatus).toBe("pending-review");
      expect(l.aiRequests).toBe(0);
      expect(l.practice.length).toBeGreaterThan(0);
      expect(l.fingerprint).toBe(factoryInputFingerprint(topic));
      expect(l.criteria.length).toBeGreaterThanOrEqual(3);
    }
  });
  it("shares a complete acyclic knowledge graph rather than duplicating it per book", () => {
    expect(new Set(knowledgeBase.map((u) => u.category))).toEqual(
      new Set(categories),
    );
    expect(knowledgeGraph.prerequisites(["converb"])).toContain(
      "vowel-harmony",
    );
    expect(new Set(knowledgeBase.map((u) => u.id)).size).toBe(
      knowledgeBase.length,
    );
  });
  it("counts genuine prompt/answer pairs, not seeds or distractor orders", () => {
    expect(exerciseBank.length).toBeGreaterThan(250);
    expect(
      new Set(exerciseBank.map((t) => JSON.stringify([t.prompt, t.answer])))
        .size,
    ).toBe(exerciseBank.length);
    for (const t of exerciseBank) {
      expect(factoryTaskSchema.safeParse(t).success).toBe(true);
      expect(t.choices).toContain(t.answer);
      expect(new Set(t.choices).size).toBe(t.choices.length);
      expect(knowledgeBase.some((u) => u.id === t.knowledgeId)).toBe(true);
    }
    expect(nounForms.find((x) => x[0] === "кітап")?.[2]).toBe("кітабым");
    expect(nounForms.find((x) => x[0] === "өзен")?.[7]).toBe("өзеннен");
    expect(verbForms.find((x) => x[0] === "оқы")?.[1]).toBe("оқимын");
  });
  it("rejects fabricated alignment and does not turn topic 25 into arbitrary content", () => {
    const t = confirmedTopicSpecs[0];
    expect(() => createFactoryLesson({ ...t, title: "Тема 25" })).toThrow();
    expect(() => createFactoryLesson({ ...t, grade: 1 })).toThrow();
    expect(() =>
      createFactoryLesson({ ...t, bookId: "different-edition" }),
    ).toThrow();
    expect(() =>
      createFactoryLesson({ ...t, objectiveIds: ["invented"] }),
    ).toThrow();
    expect(
      resolvePersonalTopic("25", 11, "Қазақ тілі мен әдебиеті").match,
    ).toBeNull();
    expect(
      resolvePersonalTopic("экотуризм", 6, "Қазақ тілі мен әдебиеті").match,
    ).toBeNull();
    expect(
      resolvePersonalTopic("экотуризм", 11, "Қазақ тілі мен әдебиеті").match
        ?.baseLessonId,
    ).toBe("tb11-p2-5");
  });
  it("cached outputs cannot mutate future lessons; targeted practice stays within selected units", () => {
    const t = confirmedTopicSpecs[0],
      l = cachedFactoryLesson(t);
    l.base.title = "tampered";
    expect(cachedFactoryLesson(t).base.title).toBe(t.title);
    expect(targetedPractice(["cases"], 3)).toEqual(
      targetedPractice(["cases"], 3),
    );
    expect(
      targetedPractice(["cases"], 3).every((t) => t.knowledgeId === "cases"),
    ).toBe(true);
    expect(targetedPractice(["missing"])).toEqual([]);
  });
});
