"use client";
import { useStore } from "@/lib/store";
import { editorialText } from "@/lib/editorial-i18n";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { knowledgeBase } from "./knowledge-base";
import { exerciseBank } from "./exercise-bank";
import {
  createFoundationLesson,
  foundationReviewMarkdown,
} from "./lesson-factory";
const progressSchema = z.object({
  selected: z.string().max(100).default(""),
  answers: z.record(z.string(), z.string().max(1000)).default({}),
  writing: z.record(z.string(), z.string().max(15000)).default({}),
});
const key = "til-foundation-v1";
const available = knowledgeBase.filter((u) =>
  exerciseBank.some(
    (t) => t.knowledgeId === u.id && t.type !== "comprehension",
  ),
);
export default function FoundationLibrary() {
  const {
    state: { locale },
  } = useStore();
  const categoryLabels = {
    phonetics: ["Phonetics", "Фонетика", "Фонетика"],
    orthography: ["Spelling", "Орфография", "Емле"],
    morphology: ["Morphology", "Морфология", "Морфология"],
    lexicology: ["Vocabulary", "Лексика", "Лексика"],
    "word-formation": ["Word formation", "Словообразование", "Сөзжасам"],
    syntax: ["Syntax", "Синтаксис", "Синтаксис"],
    punctuation: ["Punctuation", "Пунктуация", "Тыныс белгілері"],
    stylistics: ["Style", "Стилистика", "Стилистика"],
    grammar: ["Grammar", "Грамматика", "Грамматика"],
    reading: ["Reading", "Чтение", "Оқылым"],
    listening: ["Listening", "Аудирование", "Тыңдалым"],
    writing: ["Writing", "Письмо", "Жазылым"],
    speaking: ["Speaking", "Говорение", "Айтылым"],
    literature: ["Literature", "Литература", "Әдебиет"],
    culture: ["Culture", "Культура", "Мәдениет"],
  };
  const categoryLabel = (category: keyof typeof categoryLabels) =>
    categoryLabels[category][locale === "en" ? 0 : locale === "ru" ? 1 : 2];
  const [progress, setProgress] = useState(() => progressSchema.parse({}));
  const [ready, setReady] = useState(false),
    [error, setError] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setProgress(progressSchema.parse(JSON.parse(raw)));
    } catch {
      setError(editorialText(locale, "closure.0"));
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready || error) return;
    try {
      localStorage.setItem(key, JSON.stringify(progress));
    } catch {
      setError(editorialText(locale, "closure.1"));
    }
  }, [progress, ready, error]);
  const lesson = useMemo(
    () =>
      available.some((u) => u.id === progress.selected)
        ? createFoundationLesson(progress.selected)
        : null,
    [progress.selected],
  );
  return (
    <details
      className="card mt-6 p-5"
      aria-label={editorialText(locale, "closure.2")}
    >
      <summary className="font-bold">
        {editorialText(locale, "closure.3")} {available.length})
      </summary>
      <p className="notice mt-3">{editorialText(locale, "closure.4")}</p>
      <label className="field mt-4">
        {editorialText(locale, "closure.5")}
        <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <label className="field mt-3">
        {editorialText(locale, "closure.6")}
        <select
          value={progress.selected}
          onChange={(e) =>
            setProgress((s) => ({ ...s, selected: e.target.value }))
          }
        >
          <option value="">{editorialText(locale, "closure.7")}</option>
          {available
            .filter(
              (u) =>
                u.id === progress.selected ||
                `${u.label} ${u.category}`
                  .toLocaleLowerCase("kk")
                  .includes(query.toLocaleLowerCase("kk")),
            )
            .map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
        </select>
      </label>
      {error && <p role="alert">{error}</p>}
      {lesson && (
        <article
          className="mt-5"
          aria-label={editorialText(locale, "closure.8")}
        >
          <h2 className="font-bold text-xl">{lesson.unit.label}</h2>
          <button
            type="button"
            className="underline py-3"
            onClick={() => {
              const url = URL.createObjectURL(
                new Blob([foundationReviewMarkdown(lesson.unit.id)], {
                  type: "text/markdown;charset=utf-8",
                }),
              );
              const a = document.createElement("a");
              a.href = url;
              a.download = `til-foundation-${lesson.unit.id}-review.md`;
              a.click();
              setTimeout(() => URL.revokeObjectURL(url), 0);
            }}
          >
            {editorialText(locale, "closure.9")}
          </button>
          <p className="content-note">
            {editorialText(locale, "closure.10")}{" "}
            {categoryLabel(lesson.unit.category)}
          </p>
          <h3 className="font-bold mt-4">
            {editorialText(locale, "closure.11")}
          </h3>
          {lesson.unit.learningGoals.map((g) => (
            <p key={g}>{g}</p>
          ))}
          <h3 className="font-bold mt-4">
            {editorialText(locale, "closure.12")}
          </h3>
          <p>{lesson.unit.explanation}</p>
          <h3 className="font-bold mt-4">
            {editorialText(locale, "closure.13")}
          </h3>
          {lesson.unit.examples.map((e) => (
            <p className="notice" key={e}>
              {e}
            </p>
          ))}
          <h3 className="font-bold mt-4">
            {editorialText(locale, "closure.14")}
          </h3>
          {[...lesson.unit.constraints, ...lesson.unit.exceptions].map(
            (v, i) => (
              <p key={i}>{v}</p>
            ),
          )}
          <details className="mt-3">
            <summary>{editorialText(locale, "closure.15")}</summary>
            {lesson.unit.prerequisites.map((id) => (
              <button
                key={id}
                className="underline p-3"
                type="button"
                disabled={!available.some((u) => u.id === id)}
                onClick={() => setProgress((s) => ({ ...s, selected: id }))}
              >
                {knowledgeBase.find((u) => u.id === id)?.label ?? id}
              </button>
            ))}
          </details>
          <h3 className="font-bold mt-4">
            {editorialText(locale, "closure.16")}
          </h3>
          {lesson.practice.map((q) => (
            <fieldset key={q.id} className="mt-4">
              <legend>{q.prompt}</legend>
              {q.choices.map((c) => (
                <label className="flex gap-3 py-3" key={c}>
                  <input
                    type="radio"
                    name={`foundation-${q.id}`}
                    checked={progress.answers[q.id] === c}
                    onChange={() =>
                      setProgress((s) => ({
                        ...s,
                        answers: { ...s.answers, [q.id]: c },
                      }))
                    }
                  />
                  {c}
                </label>
              ))}
              {progress.answers[q.id] && (
                <p role="status">
                  {progress.answers[q.id] === q.answer
                    ? editorialText(locale, "closure.17")
                    : `${locale === "kk" ? "Қайта қараңыз" : locale === "ru" ? "Пересмотрите" : "Review your answer"}. ${q.answer}. `}
                  {q.explanation}
                </p>
              )}
            </fieldset>
          ))}
          <h3 className="font-bold mt-4">
            {editorialText(locale, "closure.18")}
          </h3>
          {lesson.unit.typicalErrors.map((e) => (
            <p key={e}>{e}</p>
          ))}
          <label className="field mt-4">
            {lesson.writing}
            <textarea
              maxLength={15000}
              value={progress.writing[lesson.id] ?? ""}
              onChange={(e) =>
                setProgress((s) => ({
                  ...s,
                  writing: { ...s.writing, [lesson.id]: e.target.value },
                }))
              }
            />
          </label>
          <p className="mt-3">{lesson.speaking}</p>
          <h3 className="font-bold mt-4">
            {editorialText(locale, "closure.19")}
          </h3>
          <ul>
            {lesson.criteria.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <p className="content-note">{editorialText(locale, "closure.20")}</p>
          <details>
            <summary>{editorialText(locale, "closure.21")}</summary>
            {lesson.unit.sources.map((s) => (
              <p key={s.url}>
                <a
                  className="underline"
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {editorialText(locale, "closure.22")}
                </a>
                :{" "}
                {locale === "kk"
                  ? "Жалпы бағдарлама контексі ғана. Бұл авторлық түсіндірменің жеке дереккөз тексеруі мен ресми мақсаттарға сәйкестігі расталмаған."
                  : locale === "ru"
                    ? "Только общий программный контекст. Индивидуальная проверка источников и официальное соответствие этого авторского объяснения не подтверждены."
                    : s.scope}
              </p>
            ))}
          </details>
        </article>
      )}
    </details>
  );
}
