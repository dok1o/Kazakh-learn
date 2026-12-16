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
    type: b.accepted.length ? "type" : "repeat",
    vocab: [],
    en: `${b.title}\n${b.text}`,
    ru: `${b.title}\n${b.text}`,
    kz: b.accepted.length ? undefined : b.text,
    accepted: b.accepted,
    explainEn: b.explanation,
    explainRu: b.explanation,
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
