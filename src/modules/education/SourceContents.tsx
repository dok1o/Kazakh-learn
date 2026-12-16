"use client";
import { editorialText } from "@/lib/editorial-i18n";
import { useState } from "react";
import { useStore } from "@/lib/store";
import contents from "../../../data/curriculum/confirmed-contents.json";
import { schoolLessons } from "./school-lessons";
import SchoolLearning from "./SchoolLearning";
export default function SourceContents({ bookId }: { bookId: string }) {
  const interfaceLocale = useStore().state.locale;

  const { state } = useStore();
  const t = (kk: string, ru: string, en: string) =>
    state.locale === "kk" ? kk : state.locale === "ru" ? ru : en;
  const [support, setSupport] = useState("");
  const book = contents.find((b) => b.bookId === bookId);
  if (!book) return null;
  const lesson = schoolLessons.find((l) => l.id === support);
  return (
    <details
      className="mt-5 border-y border-line py-4"
      aria-label={editorialText(interfaceLocale, "interface.28")}
    >
      <summary>
        {t(
          "Баспа көзінен алынған мазмұн",
          "Оглавление из источника издателя",
          "Contents extracted from publisher source",
        )}
      </summary>
      <p className="notice mt-3">
        {t(
          "9 бөлім, 36 тақырып атауы. Бұл — мазмұн метадерегі, толық жылдық оқу курсы емес. Тәуелсіз тексеру, ресми мақсаттарға сәйкестік және қазіргі қолданыс растауы әлі жоқ. Бет нөмірі сабақ нөмірі емес.",
          "9 разделов, 36 заголовков. Это метаданные оглавления, а не полный годовой курс. Независимая проверка, сопоставление официальных целей и актуального допуска ещё не выполнены. Номер страницы — не номер урока.",
          "9 sections, 36 headings. Contents metadata is not a full-year learning course. Independent review, official-objective alignment and current admission remain unverified. Page numbers are not lesson numbers.",
        )}
      </p>
      <p>
        {book.authors.join(", ")} · {book.year} · ISBN {book.isbn}
      </p>
      <a
        href={book.source}
        target="_blank"
        rel="noreferrer"
        className="underline"
      >
        {t(
          "Баспаның ашық EPUB дереккөзі",
          "Открытый EPUB издателя",
          "Publisher's public EPUB source",
        )}
      </a>
      <ol>
        {book.sections.map((s, n) => (
          <li key={s.title} className="mt-4">
            <h4 className="font-semibold">
              {n + 1}. {s.title}
            </h4>
            <ul>
              {s.entries.map((e) => (
                <li key={e.page}>
                  {e.title} · {t("бет", "стр.", "p.")} {e.page}
                </li>
              ))}
            </ul>
            {!!s.supportLessonIds.length && (
              <details className="mt-2">
                <summary>
                  {t(
                    "Қосымша дағды жаттығуы (тақырыпты алмастырмайды)",
                    "Дополнительная тренировка навыка (не замена темы)",
                    "Supplemental skill practice (not a topic replacement)",
                  )}
                </summary>
                {s.supportLessonIds.map((id) => (
                  <button
                    key={id}
                    className="lesson-row"
                    onClick={() => setSupport(id)}
                  >
                    {schoolLessons.find((l) => l.id === id)?.title}
                  </button>
                ))}
              </details>
            )}
          </li>
        ))}
      </ol>
      {lesson && (
        <section
          className="mt-5"
          aria-label={editorialText(interfaceLocale, "interface.29")}
        >
          <p className="notice">
            {t(
              "Бұрынғы авторлық сабақ қайта қолданылды. Бұл оқулық мәтіні де, дәл осы тақырыптың толық баламасы да емес.",
              "Повторно используется существующий авторский урок. Это не текст учебника и не полный эквивалент выбранной темы.",
              "Reuses an existing original lesson. It is neither textbook text nor a complete equivalent of this topic.",
            )}
          </p>
          <SchoolLearning
            key={support}
            bookId={lesson.bookId}
            launchLessonId={lesson.id}
          />
        </section>
      )}
    </details>
  );
}
