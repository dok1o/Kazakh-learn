// SYNTHETIC CONTRACT FIXTURES ONLY. Never imported into a production catalogue/publication.
import {
  parseCurriculum,
  type Lesson,
  type LessonContext,
  type Book,
} from "./index";
export const fixtureBook: Book = {
  id: "fixture-only-book",
  grade: 11,
  subject: "Қазақ тілі",
  year: 2020,
  authors: ["SYNTHETIC TEST AUTHOR"],
  publisher: "TEST ONLY",
  medium: "kk",
  track: "both",
};
const source = {
  url: "https://example.org/synthetic-test-only",
  locator: "Not an official curriculum; test fixture",
  checkedAt: "2026-10-20",
  rights: "original" as const,
};
export function fixtureCurriculum() {
  return parseCurriculum({
    schemaVersion: 1,
    id: "fixture-curriculum",
    version: "test-v1",
    bookId: fixtureBook.id,
    bookEdition: "test-edition",
    coverage: "partial",
    source,
    review: {
      status: "human-approved",
      reviewer: "SYNTHETIC TEST REVIEWER",
      at: "2026-10-20T00:00:00Z",
    },
    objectives: [
      {
        id: "fixture-objective",
        text: "Synthetic objective for contract testing only",
        grade: 11,
        subject: "Қазақ тілі",
        source,
        status: "verified",
      },
    ],
    topics: [17, 25, 26, 27].map((number) => ({
      id: `fixture-topic-${number}`,
      bookId: fixtureBook.id,
      number,
      title: `SYNTHETIC TOPIC ${number}`,
      quarter: 3,
      section: "TEST ONLY",
      part: 1,
      pages: null,
      objectiveIds: ["fixture-objective"],
      grammar: ["locative"],
      categories: ["test"],
      skills: ["writing"],
      difficulty: 3,
      required: ["locative"],
      recommended: [],
      related: [],
      source,
      status: "verified",
      contentVersion: "test-v1",
    })),
  });
}
export function fixtureLesson(c: LessonContext): Lesson {
  return {
    schemaVersion: 1,
    topicId: c.topicId,
    curriculumVersion: c.curriculumVersion,
    objectiveIds: c.objectiveIds,
    title: c.topicTitle,
    introduction: "Synthetic original test introduction",
    theory: "Synthetic test theory",
    grammar: "Synthetic test explanation",
    vocabulary: [{ term: "мектеп", meaning: "school" }],
    examples: ["Мен мектептемін.", "Кітап үстелде тұр."],
    listening: {
      script: "Original synthetic teacher-read script.",
      audioUrl: null,
      mode: "teacher-read-script",
    },
    tasks: c.taskTypes.map((skill, i) => ({
      id: `fixture-task-${i}`,
      skill,
      question: "Original synthetic question?",
      choices: ["мектепте", "мектептен"],
      answers: ["мектепте"],
      explanation: "Original synthetic explanation.",
      criteria: "Correct form",
      difficulty: 2,
    })),
    extraPractice: [
      {
        id: "fixture-extra",
        skill: "grammar",
        question: "Synthetic practice?",
        choices: [],
        answers: ["мектепте"],
        explanation: "Synthetic explanation",
        criteria: "Correct form",
        difficulty: 2,
      },
    ],
    sourceUrls: c.sources.map((s) => s.url),
    ageReview: "pending",
    methodologyStatus: "pending-review",
  };
}
