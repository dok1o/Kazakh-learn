import { describe, it, expect } from "vitest";
import books from "@/data/education/textbooks.json";
import {
  emptyTrajectory,
  moveTo,
  mastery,
  selfReport,
  diagnose,
  trajectorySchema,
  type Position,
} from "./trajectory";
const position = (topic = "Тема 25", bookId = books[0].id): Position => ({
  bookId,
  topic,
  quarter: 3,
  section: "Школьный раздел",
  number: 25,
  page: null,
  origin: "learner",
});
describe("unlocked textbook trajectories", () => {
  it("finds an eleventh grade edition by real author", () => {
    expect(
      books.filter(
        (b) =>
          b.grade === 11 && b.authors.some((a) => a.includes("Ерназарова")),
      ),
    ).toHaveLength(1);
  });
  it("does not invent cover reuse rights or verified TOCs", () => {
    expect(books.filter((b) => b.grade === 7).length).toBeGreaterThan(1);
    expect(
      books.every((b) => b.cover === null && b.tocStatus === "unverified"),
    ).toBe(true);
  });
  it("starts at topic 25 without passing 1–24", () => {
    const s = moveTo(emptyTrajectory, position());
    expect(s.current?.number).toBe(25);
    expect(s.evidence).toEqual([]);
    for (let n = 1; n < 25; n++)
      expect(mastery(s, books[0].id, `Тема ${n}`)).toBe("unknown");
  });
  it("earlier and future topics have no gates", () => {
    let s = moveTo(emptyTrajectory, position());
    s = moveTo(s, position("Тема 1"));
    s = moveTo(s, position("Тема 50"));
    expect(s.history).toHaveLength(3);
    expect(s.current?.topic).toBe("Тема 50");
  });
  it("distinguishes a concrete error from missing evidence", () => {
    expect(
      diagnose({ locative: "кітапхана", possessive: "skip" }).map(
        (r) => r.result,
      ),
    ).toEqual(["gap", "unknown"]);
    expect(diagnose({ locative: "кітапханада" })[0].result).toBe("confirmed");
  });
  it("changing edition preserves separate evidence and positions", () => {
    let s = selfReport(
      moveTo(emptyTrajectory, position()),
      "previously-studied",
    );
    s = moveTo(s, position("Тема 25", books[1].id));
    expect(mastery(s, books[0].id, "Тема 25")).toBe("previously-studied");
    expect(mastery(s, books[1].id, "Тема 25")).toBe("unknown");
    expect(s.history).toHaveLength(2);
  });
  it("a teacher position also cannot confer mastery", () => {
    const s = moveTo(emptyTrajectory, { ...position(), origin: "teacher" });
    expect(s.evidence).toHaveLength(0);
  });
  it("persists all history through JSON and schema validation", () => {
    const s = selfReport(moveTo(emptyTrajectory, position()), "review-needed");
    expect(trajectorySchema.parse(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it("rejects invalid page and quarter inputs", () => {
    expect(() =>
      moveTo(emptyTrajectory, { ...position(), quarter: 5 }),
    ).toThrow();
  });
});
