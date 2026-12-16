"use client";
import { editorialText } from "@/lib/editorial-i18n";
import { useState } from "react";
import books from "@/data/education/textbooks.json";
import route from "@/data/education/route-11.json";
import objectives from "@/data/education/objectives.json";
import lesson from "@/data/education/pilot-lesson.json";
import { useStore } from "@/lib/store";
export default function Curriculum() {
  const interfaceLocale = useStore().state.locale;

  const { state } = useStore();
  const [quarter, setQuarter] = useState(3);
  const [opened, setOpened] = useState(false);
  const l = (kk: string, ru: string, en: string) =>
    state.locale === "kk" ? kk : state.locale === "en" ? en : ru;
  return (
    <section className="mt-8 border-b border-line pb-8">
      <h2 className="text-2xl font-semibold">
        {l(
          "11-сынып · Қазақ тілі мен әдебиеті",
          "11 класс · Казахский язык и литература",
          "Grade 11 · Kazakh language and literature",
        )}
      </h2>
      <p className="notice mt-4">
        {l(
          "Оқыту тілі қазақша емес сыныптарға арналған бағдарлама бағыты. Деректердің бір бөлігі құрылымдалған; толық курс емес. Авторлық сабақ мұғалім тексеруін күтуде. Қазақша атаулар редакциялық аударма, тіл маманы тексеруі керек.",
          "Маршрут программы для классов с неказахским языком обучения. Частичная структуризация, не полный курс и не оглавление учебника. Авторский урок ожидает проверки учителя. Казахские названия — редакционные переводы, ожидают языковой проверки.",
          "Partial program route for non-Kazakh-medium classes, not a complete course or textbook contents. The original lesson and Kazakh display titles await teacher and language review.",
        )}
      </p>
      <a
        className="underline inline-block mt-4"
        href={route.sourceUrl}
        target="_blank"
        rel="noreferrer"
      >
        {l(
          "Дереккөз: №399, 84-қосымша",
          "Источник: №399, приложение 84",
          "Source: Order 399, annex 84",
        )}
      </a>
      <label className="field mt-5">
        {l("Тоқсан", "Четверть", "Quarter")}
        <select
          value={quarter}
          onChange={(e) => setQuarter(Number(e.target.value))}
        >
          {[1, 2, 3, 4].map((q) => (
            <option key={q}>{q}</option>
          ))}
        </select>
      </label>
      <ol className="mt-5">
        {route.units
          .filter((u) => u.quarter === quarter)
          .map((u) => (
            <li className="py-4 border-b border-line" key={u.id}>
              <h3 className="font-semibold">{u.title}</h3>
              <p>{u.literatureReference}</p>
              <p className="text-sm text-ink2">
                {l(
                  "Бағдарлама тақырыбы құрылымдалған · мұғалім мақұлдамаған",
                  "Тема программы структурирована · не утверждена учителем",
                  "Program topic structured · not teacher approved",
                )}
              </p>
            </li>
          ))}
      </ol>
      <details className="mt-5">
        <summary>
          {l(
            "Оқулықтар: тексерілген метадеректер",
            "Учебники: сверенные метаданные",
            "Textbooks: source-checked metadata",
          )}
        </summary>
        {books
          .filter((b) => b.grade === 11)
          .map((b) => (
            <article className="py-3" key={b.id}>
              <h3>
                {b.title} · {b.year}
              </h3>
              <p>
                {b.authors.join(", ")} · {b.publisher}
              </p>
              <a
                className="underline"
                href={b.officialUrl}
                target="_blank"
                rel="noreferrer"
              >
                №216 · 14.07.2026
              </a>
              <p>
                {l(
                  "Электрондық нұсқа сілтемесі тексерілмеген. Қолданыс мерзімін жеке тексеру қажет.",
                  "Ссылка на электронную версию не проверена. Действие конкретной позиции требует отдельной проверки.",
                  "Electronic edition link unverified; row-level effectivity review pending.",
                )}
              </p>
            </article>
          ))}
      </details>
      <button
        className="btn-3d btn-Forest mt-5 px-5 py-3"
        onClick={() => setOpened(!opened)}
        aria-expanded={opened}
      >
        {lesson.title} ·{" "}
        {l("авторлық сабақ", "авторский урок", "original lesson")}
      </button>
      {opened && (
        <article className="mt-5 space-y-5">
          <p className="notice">
            {l(
              "Мұғалім тексеруін күтуде. Ресми баға қойылмайды. Тыңдалым мәтінін мұғалім оқиды; дайын жазба жоқ.",
              "Ожидает проверки учителя. Официальная оценка не выставляется. Текст для аудирования читает учитель; записи нет.",
              "Awaiting teacher review. No official grade. Teacher-read listening script; no recording available.",
            )}
          </p>
          <p className="text-lg leading-relaxed" lang="kk">
            {lesson.text}
          </p>
          <dl>
            {lesson.vocabulary.map((v) => (
              <div key={v.term}>
                <dt className="font-semibold">{v.term}</dt>
                <dd>{v.meaning}</dd>
              </div>
            ))}
          </dl>
          <p lang="kk">{lesson.grammar}</p>
          {lesson.tasks.map((t) => (
            <section key={t.skill}>
              <h3 className="font-semibold">{t.skill}</h3>
              <p lang="kk">{t.prompt}</p>
            </section>
          ))}
          <h3 className="font-semibold">
            {l("Бағалау өлшемдері", "Критерии обсуждения", "Discussion rubric")}
          </h3>
          {lesson.rubric.map((r) => (
            <p key={r.criterion}>
              {r.criterion}: {r.descriptors.join(" / ")}
            </p>
          ))}
          <h3 className="font-semibold">
            {l("Қайта өңдеу", "Доработка", "Revision")}
          </h3>
          <ul>
            {lesson.revision.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <details>
            <summary>
              {editorialText(interfaceLocale, "interface.39")}
              {l("жоба", "черновик", "draft")}
            </summary>
            {lesson.lessonPlan.map((s, i) => (
              <p key={i}>
                {s.minutes}
                {editorialText(interfaceLocale, "interface.40")}
                {s.activity}
              </p>
            ))}
          </details>
          <details>
            <summary>
              {l(
                "Оқу мақсаттары және дереккөз",
                "Цели и источник",
                "Objectives and provenance",
              )}
            </summary>
            <p>{lesson.alignment}</p>
            {objectives
              .filter((o) => lesson.objectiveIds.includes(o.id))
              .map((o) => (
                <p key={o.id} lang="ru">
                  <a className="underline" href={o.sourceUrl}>
                    {o.id}
                  </a>{" "}
                  — {o.sourceText}
                </p>
              ))}
          </details>
        </article>
      )}
    </section>
  );
}
