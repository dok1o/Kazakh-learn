import type { SchoolLesson } from "../education/school-lessons";
import {
  draftSchema,
  type LessonDraft,
} from "../../../supabase/functions/_shared/lesson-schema";
export { draftSchema, type LessonDraft };
import type { Exercise } from "@/data/curriculum";
export function emptyDraft(locale: "en" | "ru" | "kk" = "ru"): LessonDraft {
  const copy =
    locale === "kk"
      ? [
          "Жаңа сабақ",
          "Оқу мақсатын көрсетіңіз",
          "Кіріспе",
          "Авторлық мәтін мен нұсқаулық қосыңыз.",
        ]
      : locale === "en"
        ? [
            "New lesson",
            "Enter a learning goal",
            "Introduction",
            "Add original text and instructions.",
          ]
        : [
            "Новый урок",
            "Укажите образовательную цель",
            "Вводная часть",
            "Добавьте авторский текст и инструкцию.",
          ];
  return {
    version: 1,
    id: crypto.randomUUID(),
    revision: 1,
    title: copy[0],
    grade: 11,
    objectives: copy[1],
    status: "draft",
    blocks: [
      {
        id: crypto.randomUUID(),
        kind: "reading",
        title: copy[2],
        text: copy[3],
        accepted: [],
        explanation: "",
        minutes: 5,
      },
    ],
  };
}
/** Same Explore lesson engine; ungraded blocks remain exposure, never false correct answers. */
export function draftToExercises(draft: LessonDraft): Exercise[] {
  return draftSchema.parse(draft).blocks.map((b) => ({
    id: b.id,
    type: b.accepted.length ? "type" : "teach",
    vocab: [],
    en: `${b.title}\n${b.text}`,
    ru: `${b.title}\n${b.text}`,
    kk: `${b.title}\n${b.text}`,
    kz: b.accepted.length ? undefined : b.text,
    accepted: b.accepted,
    explainEn: b.explanation,
    explainRu: b.explanation,
    explainKk: b.explanation,
  }));
}
export const MAX_DOCUMENT_BYTES = 200_000;
export function validateDocument(name: string, size: number): string | null {
  if (size > MAX_DOCUMENT_BYTES)
    return "Максимальный размер TXT — 200 КБ / TXT limit is 200 KB";
  if (!name.toLowerCase().endsWith(".txt"))
    return "Поддерживается TXT. PDF/DOCX/OCR ещё не подключены / Only TXT is supported.";
  return null;
}

/** Original source material becomes a NEW editable draft, never an approval. */
export function schoolLessonToDraft(lesson: SchoolLesson): LessonDraft {
  const block = (
    kind: LessonDraft["blocks"][number]["kind"],
    title: string,
    text: string,
    minutes: number,
    accepted: string[] = [],
    explanation = "",
  ) => ({
    id: crypto.randomUUID(),
    kind,
    title,
    text,
    minutes,
    accepted,
    explanation,
  });
  const plan = lesson.teaching;
  return draftSchema.parse({
    version: 1,
    id: crypto.randomUUID(),
    revision: 1,
    status: "draft",
    title: lesson.title,
    grade: lesson.grade,
    objectives:
      lesson.learningGoals.join("; ") ||
      "Оқылым, тілдік үлгі және дәлелді жауап",
    blocks: [
      block(
        "reading",
        "Мақсат және кіріспе",
        plan?.introduction ||
          lesson.learningGoals.join("; ") ||
          `«${lesson.title}» мәтінін оқып, негізгі ойды дәлелде; тілдік үлгіні қолданып, өз жауабыңды түзет.`,
        3,
      ),
      block("reading", "Оқылым", lesson.text, 8),
      block(
        "reading",
        "Сөздік",
        lesson.vocabulary
          .map(([word, meaning]) => `${word} — ${meaning}`)
          .join("\n"),
        3,
      ),
      block("reading", "Тілдік бағдар", plan?.theory ?? lesson.grammar, 5),
      ...lesson.questions.map((q, i) =>
        block(
          "writing",
          `Түсіну ${i + 1}`,
          q.prompt,
          2,
          [q.answer],
          q.explanation,
        ),
      ),
      block("writing", "Жазылым", lesson.writing, 8),
      block("speaking", "Айтылым", lesson.speaking, 5),
      block(
        "reading",
        "Өзіндік бағалау және түзету",
        plan
          ? [...plan.rubric, plan.revision].join("\n")
          : `Үлгіні салыстыр: ${lesson.model}\nЖауапқа мәтіннен тірек келтір. Бір түзетудің себебін түсіндір.`,
        4,
      ),
    ],
  });
}
