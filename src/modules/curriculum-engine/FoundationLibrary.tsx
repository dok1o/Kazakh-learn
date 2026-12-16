"use client";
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
  const [progress, setProgress] = useState(() => progressSchema.parse({}));
  const [ready, setReady] = useState(false),
    [error, setError] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setProgress(progressSchema.parse(JSON.parse(raw)));
    } catch {
      setError(
        "Сақталған дерек танылмады; ол қайта жазылмайды. / Сохранение не распознано и не перезаписано.",
      );
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready || error) return;
    try {
      localStorage.setItem(key, JSON.stringify(progress));
    } catch {
      setError(
        "Сақтау мүмкін болмады. Жазбаңызды көшіріп алыңыз. / Не удалось сохранить; скопируйте работу.",
      );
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
    <details className="card mt-6 p-5" aria-label="TIL тілдік негіздер">
      <summary className="font-bold">
        Тілдік негіздер / Базовые языковые материалы ({available.length})
      </summary>
      <p className="notice mt-3">
        Авторлық қысқа сабақтар. Кез келген тақырыптан бастаңыз; алдыңғысы
        автоматты аяқталмайды. Бұл толық жылдық курс не жаңа оқулық оглавлениесі
        емес. Сынып пен жасқа сәйкестігі әдіскермен тексерілмеген. / Авторские
        базовые материалы, не полный годовой курс. Методическая проверка
        ожидается.
      </p>
      <label className="field mt-4">
        Тақырыпты іздеу / Поиск темы
        <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <label className="field mt-3">
        Тақырыпты таңдау / Выбор темы
        <select
          value={progress.selected}
          onChange={(e) =>
            setProgress((s) => ({ ...s, selected: e.target.value }))
          }
        >
          <option value="">Таңдаңыз / Выберите</option>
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
        <article className="mt-5" aria-label="Тілдік негіз сабағы">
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
            Мұғалімге экспорт / Экспорт для проверки
          </button>
          <p className="content-note">
            Тексеру күтілуде / Pending review · {lesson.unit.category}
          </p>
          <h3 className="font-bold mt-4">Мақсат / Цель</h3>
          {lesson.unit.learningGoals.map((g) => (
            <p key={g}>{g}</p>
          ))}
          <h3 className="font-bold mt-4">Түсіндіру / Теория</h3>
          <p>{lesson.unit.explanation}</p>
          <h3 className="font-bold mt-4">Үлгі / Пример</h3>
          {lesson.unit.examples.map((e) => (
            <p className="notice" key={e}>
              {e}
            </p>
          ))}
          <h3 className="font-bold mt-4">Қамту шегі / Ограничения</h3>
          {[...lesson.unit.constraints, ...lesson.unit.exceptions].map(
            (v, i) => (
              <p key={i}>{v}</p>
            ),
          )}
          <details className="mt-3">
            <summary>
              Тірек тақырыптар / Опоры (міндетті емес / необязательно)
            </summary>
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
          <h3 className="font-bold mt-4">Практика</h3>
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
                    ? "Дұрыс / Верно. "
                    : `Қайта қараңыз / Пересмотрите. ${q.answer}. `}
                  {q.explanation}
                </p>
              )}
            </fieldset>
          ))}
          <h3 className="font-bold mt-4">Жиі қате / Разбор ошибки</h3>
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
          <h3 className="font-bold mt-4">Өзіндік тексеру / Критерии</h3>
          <ul>
            {lesson.criteria.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <p className="content-note">
            Жазылым мен айтылым автоматты бағаланбайды. Аудиосыз тыңдалым
            тіркелмейді. Жауап беру білімді толық меңгеру дегенді білдірмейді.
          </p>
          <details>
            <summary>Дерек негізі / Источники</summary>
            {lesson.unit.sources.map((s) => (
              <p key={s.url}>
                <a
                  className="underline"
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Бағдарлама контексі
                </a>
                : {s.scope}
              </p>
            ))}
          </details>
        </article>
      )}
    </details>
  );
}
