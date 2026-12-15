import { describe, expect, it } from "vitest";
import { createPracticeSession } from "./session";
import { DEFAULT_STATE } from "@/lib/store";
import { assessmentEvents } from "@/modules/assessment/events";
import { newVocabState } from "@/lib/core";
describe("practice snapshot", () => {
  it("has no random practice for a new learner", () =>
    expect(createPracticeSession(DEFAULT_STATE, 10, "p")).toBeNull());
  it("prioritises errors and only uses encountered distractors", () => {
    const state = {
      ...DEFAULT_STATE,
      vocab: { salem: newVocabState(1), raqmet: newVocabState(1000) },
      events: assessmentEvents("s", "e", "type", ["raqmet"], false, new Set()),
    };
    const session = createPracticeSession(state, 10, "p")!;
    expect(session.reason).toBe("errors");
    expect(session.sourceIds[0]).toBe("raqmet");
    for (const e of session.exercises)
      for (const id of e.options ?? [])
        expect(["salem", "raqmet"]).toContain(id);
    const frozen = JSON.stringify(session);
    state.vocab.raqmet.box = 5;
    state.vocab.raqmet.due = 10000;
    expect(JSON.stringify(session)).toBe(frozen);
    expect(session.id).toBe("p");
  });
  it("uses typed recall when there are no honest distractors", () => {
    const session = createPracticeSession(
      { ...DEFAULT_STATE, vocab: { salem: newVocabState(1) } },
      10,
      "p",
    )!;
    expect(session.exercises[0].type).toBe("type");
    expect(session.reason).toBe("due");
  });
  it("distinguishes voluntary practice from due repetition", () => {
    const session = createPracticeSession(
      { ...DEFAULT_STATE, vocab: { salem: newVocabState(10000) } },
      10,
      "p",
    )!;
    expect(session.reason).toBe("voluntary");
  });
});
