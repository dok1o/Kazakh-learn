import { describe, expect, it } from "vitest";
import {
  assessmentEvents,
  appendAttempt,
  summarize,
  type AttemptEvent,
} from "./events";
import { migrateState } from "./migration";
import { DEFAULT_STATE } from "@/lib/store";
const make = (kind = "mc", ok = true) =>
  assessmentEvents("session", "exercise", kind, ["salem"], ok, new Set())[0];
describe("assessment contract", () => {
  it("does not grade exposure or self-reported pronunciation", () => {
    expect(
      summarize([
        make("teach"),
        { ...make("repeat"), exerciseId: "repeat", id: "repeat" },
      ]).accuracy,
    ).toBeNull();
  });
  it("does not duplicate attempts", () => {
    const a = make();
    expect(appendAttempt([a], a)).toHaveLength(1);
    expect(
      appendAttempt([a], { ...a, id: "different-transport-id" }),
    ).toHaveLength(1);
    expect(summarize([a, a]).graded).toBe(1);
  });
  it("retains the first attempt when the retry succeeds", () => {
    const first = make("mc", false);
    const retry: AttemptEvent = {
      ...first,
      id: "retry",
      attempt: 2,
      outcome: "correct",
    };
    expect(summarize([retry, first]).accuracy).toBe(0);
  });
  it("grades matching pairs consistently", () => {
    const events = assessmentEvents(
      "s",
      "m",
      "match",
      ["a", "b"],
      false,
      new Set(["b"]),
      ["a", "b"],
    );
    expect(summarize(events)).toMatchObject({
      graded: 2,
      correct: 1,
      accuracy: 50,
      mistakes: ["b"],
    });
  });
  it("counts skipped separately", () => {
    expect(summarize([{ ...make(), outcome: "skipped" }])).toMatchObject({
      accuracy: null,
      skipped: 1,
      graded: 0,
    });
  });
});
describe("non-destructive v1 migration", () => {
  it("retains all learning and notebook history, not legacy aggregate events", () => {
    const raw = {
      name: "Learner",
      xp: 100,
      completedLessons: { "1-1": { at: 1, xp: 10, accuracy: 100 } },
      vocab: {
        salem: { box: 2, due: 4, seen: 2, correct: 2, wrong: 0, firstSeen: 1 },
      },
    };
    const migrated = migrateState(raw, DEFAULT_STATE);
    expect(migrated.vocab).toEqual(raw.vocab);
    expect(migrated.completedLessons).toEqual(raw.completedLessons);
    expect(migrated.notebook.salem.source).toBe("legacy-v1");
    expect(migrated.events).toEqual([]);
    expect(migrateState(migrated, DEFAULT_STATE)).toEqual(migrated);
    expect(raw.xp).toBe(100);
  });
  it("rejects malformed event payloads and unknown locales", () => {
    const migrated = migrateState(
      { locale: "bad", events: [{}] },
      DEFAULT_STATE,
    );
    expect(migrated.events).toEqual([]);
    expect(migrated.locale).toBe("en");
  });
});
