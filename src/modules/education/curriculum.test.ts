import { it, expect } from "vitest";
import books from "@/data/education/textbooks.json";
import route from "@/data/education/route-11.json";
import objectives from "@/data/education/objectives.json";
import lesson from "@/data/education/pilot-lesson.json";
it("links stable source records without inventing complete grade coverage", () => {
  expect(new Set(books.map((b) => b.id)).size).toBe(books.length);
  expect(route.textbookIds.every((id) => books.some((b) => b.id === id))).toBe(
    true,
  );
  expect(
    lesson.objectiveIds.every((id) => objectives.some((o) => o.id === id)),
  ).toBe(true);
  expect(books.every((b) => b.electronicUrl === null || b.electronicUrl.startsWith("https://"))).toBe(true);
  expect(lesson.teacherVerified).toBe(false);
  expect(route.units.every((u) => u.teacherVerified === false)).toBe(true);
  expect(new Set(route.units.map((u) => u.quarter)).size).toBe(4);
  expect(lesson.lessonPlan.reduce((sum, s) => sum + s.minutes, 0)).toBe(45);
  expect(lesson.tasks).toHaveLength(4);
});
