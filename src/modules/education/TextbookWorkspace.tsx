"use client";
import { useEffect, useState } from "react";
import SchoolLearning from "./SchoolLearning";
import SourceContents from "./SourceContents";
import EngineWorkspace from "@/modules/curriculum-engine/EngineWorkspace";
import books from "@/data/education/textbooks.json";
import {
  diagnose,
  emptyTrajectory,
  mastery,
  moveTo,
  selfReport,
  trajectorySchema,
  type Trajectory,
  type Position,
} from "./trajectory";

export default function TextbookWorkspace() {
  const [state, setState] = useState<Trajectory>(emptyTrajectory),
    [ready, setReady] = useState(false),
    [error, setError] = useState("");
  const [query, setQuery] = useState(""),
    [grade, setGrade] = useState(""),
    [subject, setSubject] = useState(""),
    [medium, setMedium] = useState(""),
    [track, setTrack] = useState("");
  const [selected, setSelected] = useState(
    books.find((b) => b.id === "216-ru-11-2020-9")!.id,
  );
  const [topic, setTopic] = useState(""),
    [section, setSection] = useState(""),
    [number, setNumber] = useState(""),
    [page, setPage] = useState(""),
    [quarter, setQuarter] = useState(1);
  const [help, setHelp] = useState(false),
    [diagnostic, setDiagnostic] = useState(false),
    [answers, setAnswers] = useState<Record<string, string>>({}),
    [checked, setChecked] = useState(false);
  useEffect(() => {
    try {
      const chosen = localStorage.getItem("til-catalogue-selected-v1");
      if (chosen && books.some((b) => b.id === chosen)) setSelected(chosen);
      const raw = localStorage.getItem("til-trajectory-v1");
      if (raw) {
        const parsed = trajectorySchema.safeParse(JSON.parse(raw));
        if (parsed.success) {
          setState(parsed.data);
          if (!chosen && parsed.data.current)
            setSelected(parsed.data.current.bookId);
        } else
          setError("Сохранённая история не распознана; она не перезаписана.");
      }
    } catch {
      setError("История недоступна в этом браузере.");
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready && !error)
      try {
        localStorage.setItem("til-trajectory-v1", JSON.stringify(state));
      } catch {
        setError(
          "Не удалось сохранить историю. Не закрывайте страницу до копирования заметок.",
        );
      }
  }, [state, ready, error]);
  useEffect(() => {
    if (ready && !error)
      try {
        localStorage.setItem("til-catalogue-selected-v1", selected);
      } catch {
        setError("Не удалось сохранить выбранный учебник.");
      }
  }, [selected, ready, error]);
  const book = books.find((b) => b.id === selected) ?? books[0];
  const filtered = books.filter(
    (b) =>
      (!grade || b.grade === Number(grade)) &&
      (!subject || b.subject === subject) &&
      (!medium || b.medium === medium) &&
      (!track || b.track === track || b.track === "both") &&
      `${b.title} ${b.authors.join(" ")} ${b.publisher} ${b.year}`
        .toLocaleLowerCase()
        .includes(query.toLocaleLowerCase()),
  );
  const start = () => {
    const name =
      topic.trim() ||
      (number ? `Тема ${number}` : page ? `Страница ${page}` : "");
    if (!name) return;
    const p: Position = {
      bookId: selected,
      quarter,
      section: section.trim(),
      topic: name,
      number: number ? Number(number) : null,
      page: page ? Number(page) : null,
      origin: "learner",
    };
    setState((s) => moveTo(s, p));
    setChecked(false);
  };
  const labels = {
    unknown: "Нет данных о знаниях",
    "previously-studied": "Ранее изучал(а) — со слов ученика",
    "review-needed": "Хочу повторить",
    "task-confirmed": "Подтверждено заданием",
  };
  return (
    <section
      className="mt-10 border-b border-line pb-10"
      aria-label="Учебники и школьная тема"
    >
      <p className="eyebrow">КАТАЛОГ / ЛИЧНАЯ ТРАЕКТОРИЯ</p>
      <h2 className="text-3xl font-semibold mt-3">
        Ваш учебник. Ваша точка старта.
      </h2>
      <p className="notice mt-5">
        91 запись из редакции перечня №216 от 14.07.2026. Каталог частичный:
        другие языки обучения ещё не сверены. Для «Тіл-Байрақ», 11 класс,
        доступны подтверждённые темы обеих частей и авторские уроки; полное
        оглавление ещё не получено. Обложки не воспроизводятся без разрешения
        правообладателя. Карточка книги не означает наличие курса.
      </p>
      <div className="grid sm:grid-cols-2 gap-4 mt-5">
        <label className="field">
          Поиск по автору, названию, издательству
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="field">
          Класс каталога
          <select
            aria-label="Класс каталога"
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
          >
            <option value="">Все классы</option>
            {Array.from({ length: 11 }, (_, i) => (
              <option key={i + 1}>{i + 1}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Предмет каталога
          <select value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="">Все предметы</option>
            {["Қазақ тілі", "Қазақ әдебиеті", "Қазақ тілі мен әдебиеті"].map(
              (s) => (
                <option key={s}>{s}</option>
              ),
            )}
          </select>
        </label>
        <label className="field">
          Язык обучения каталога
          <select value={medium} onChange={(e) => setMedium(e.target.value)}>
            <option value="">Все проверенные</option>
            <option value="kk">Қазақша</option>
            <option value="ru">Русский</option>
          </select>
        </label>
        <label className="field">
          Направление
          <select value={track} onChange={(e) => setTrack(e.target.value)}>
            <option value="">Все направления</option>
            <option value="general">Общее</option>
            <option value="humanities">Общественно-гуманитарное</option>
            <option value="stem">Естественно-математическое</option>
          </select>
        </label>
      </div>
      <p className="mt-4" role="status">
        Найдено: {filtered.length}
      </p>
      <div
        className="textbook-results mt-3"
        tabIndex={0}
        aria-label="Результаты поиска учебников"
      >
        {filtered.map((b) => (
          <article key={b.id} className="border-b border-line py-5">
            <p className="eyebrow">
              {b.grade} КЛАСС · {b.year} · {b.medium.toUpperCase()}
            </p>
            <h3 className="text-xl font-semibold mt-2">{b.title}</h3>
            <p>{b.authors.join(", ")}</p>
            <p className="text-ink2">
              {b.publisher} · {b.track}{" "}
              {b.parts.length ? `· части ${b.parts.join(", ")}` : ""}
            </p>
            <div className="flex flex-wrap gap-4 mt-3">
              <button
                type="button"
                className="btn-3d px-4 py-2"
                aria-pressed={selected === b.id}
                onClick={() => setSelected(b.id)}
              >
                {selected === b.id ? "Выбран" : "Выбрать учебник"}
              </button>
              <a
                className="underline"
                href={b.officialUrl}
                target="_blank"
                rel="noreferrer"
              >
                Официальный перечень
              </a>
              {b.electronicUrl && (
                <a
                  className="underline"
                  href={b.electronicUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Страница издательства
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
      <SourceContents key={`source-${selected}`} bookId={selected} />
      <SchoolLearning key={selected} bookId={selected} />
      <form
        className="mt-8"
        onSubmit={(e) => {
          e.preventDefault();
          start();
        }}
      >
        <h3 className="text-2xl font-semibold">
          Какую тему вы сейчас проходите в школе?
        </h3>
        <p className="mt-3">
          Выбран: {book.grade} класс · {book.title} · {book.authors.join(", ")}{" "}
          · {book.year}
        </p>
        <p className="content-note">
          Пока оглавление этой редакции не проверено, укажите школьную тему
          самостоятельно. Мы не подменяем её общей последовательностью.
        </p>
        <div className="grid sm:grid-cols-2 gap-4 mt-5">
          <label className="field">
            Четверть текущей темы
            <select
              value={quarter}
              onChange={(e) => setQuarter(Number(e.target.value))}
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Раздел
            <input
              maxLength={300}
              value={section}
              onChange={(e) => setSection(e.target.value)}
            />
          </label>
          <label className="field">
            Номер темы
            <input
              type="number"
              min={1}
              max={9999}
              value={number}
              onChange={(e) => setNumber(e.target.value)}
            />
          </label>
          <label className="field">
            Страница
            <input
              type="number"
              min={1}
              max={9999}
              value={page}
              onChange={(e) => setPage(e.target.value)}
            />
          </label>
          <label className="field sm:col-span-2">
            Название или описание темы
            <input
              maxLength={500}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-4 mt-5">
          <button
            disabled={!ready || (!topic.trim() && !number && !page)}
            className="btn-3d btn-Forest px-5 py-3"
          >
            Начать с этой темы
          </button>
          <button
            type="button"
            className="underline"
            onClick={() => setHelp(!help)}
          >
            Не знаю, помогите определить
          </button>
        </div>
        {help && (
          <p className="notice mt-4">
            Откройте последнюю запись в тетради или страницу учебника, с которой
            работает класс. Впишите номер, страницу или несколько слов. Можно
            начать самостоятельную тему сейчас и уточнить школьную позицию
            позже. Автоматическое определение по описанию пока недоступно.
          </p>
        )}
      </form>
      {state.current && (
        <section
          className="mt-8 border-t border-line pt-6"
          aria-label="Текущая школьная позиция"
        >
          <p className="eyebrow">ШКОЛЬНАЯ ПОЗИЦИЯ — НЕ ОЦЕНКА ЗНАНИЙ</p>
          <h3 className="text-2xl mt-3">{state.current.topic}</h3>
          <p>
            {books
              .find((b) => b.id === state.current!.bookId)
              ?.authors.join(", ")}{" "}
            · четверть {state.current.quarter} · {state.current.section}
          </p>
          <p className="mt-3">
            Знания:{" "}
            {labels[mastery(state, state.current.bookId, state.current.topic)]}
          </p>
          <p className="content-note">
            Темы до и после текущей доступны. Предыдущие темы не засчитаны
            автоматически. Авторские уроки по подтверждённым темам доступны в
            блоке «Начать учебный урок» выше. Эта запись сама по себе фиксирует
            позицию, а не запускает урок.
          </p>
          <label className="field mt-4">
            Режим работы
            <select
              value={state.mode}
              onChange={(e) =>
                setState((s) => ({
                  ...s,
                  mode: e.target.value as Trajectory["mode"],
                }))
              }
            >
              <option value="independent">Самостоятельно</option>
              <option value="school-sync">Вместе со школой</option>
              <option value="assignments">Задания учителя</option>
            </select>
          </label>
          <div className="flex flex-wrap gap-4 mt-4">
            <button
              className="underline"
              onClick={() =>
                setState((s) => selfReport(s, "previously-studied"))
              }
            >
              Ранее изучал(а)
            </button>
            <button
              className="underline"
              onClick={() => setState((s) => selfReport(s, "review-needed"))}
            >
              Хочу повторить
            </button>
            <button
              className="underline"
              onClick={() => {
                setDiagnostic(!diagnostic);
                setChecked(false);
              }}
            >
              Необязательная мини-диагностика
            </button>
          </div>
        </section>
      )}
      {diagnostic && (
        <section className="mt-6" aria-label="Мини-диагностика">
          <h3 className="text-xl font-semibold">
            Две опоры: место и принадлежность
          </h3>
          <p>
            Авторская общая практика, не диагностика конкретного учебника.
            Пропуск означает «нет данных», а не пробел. Результат не
            подтверждает освоение школьной темы.
          </p>
          {[
            {
              id: "locative",
              prompt: "Мен … кітап оқимын. (в библиотеке)",
              options: ["кітапхана", "кітапханада", "кітапханадан"],
            },
            {
              id: "possessive",
              prompt: "Бұл — менің … . (моя книга)",
              options: ["кітап", "кітабым", "кітабың"],
            },
          ].map((q) => (
            <label key={q.id} className="field mt-4">
              {q.prompt}
              <select
                aria-label={q.prompt}
                value={answers[q.id] ?? ""}
                onChange={(e) => {
                  setAnswers((a) => ({ ...a, [q.id]: e.target.value }));
                  setChecked(false);
                }}
              >
                <option value="">Выберите ответ</option>
                {q.options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
                <option value="skip">Пропустить — нет данных</option>
              </select>
            </label>
          ))}
          <button
            className="btn-3d px-4 py-3 mt-4"
            onClick={() => setChecked(true)}
          >
            Показать рекомендации
          </button>
          {checked && (
            <ul className="mt-4">
              {diagnose(answers).map((r) => (
                <li className="border-b border-line py-4" key={r.id}>
                  <strong>
                    {r.label}:{" "}
                    {r.result === "unknown"
                      ? "нет данных"
                      : r.result === "confirmed"
                        ? "этот ответ верный"
                        : "в этом задании есть ошибка"}
                  </strong>
                  {r.result === "gap" && (
                    <p>
                      Можно повторить: {r.practice} Связь с более ранней темой
                      учебника пока не сверена. Продолжать текущую тему можно
                      сразу.
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      <EngineWorkspace
        bookId={state.current?.bookId ?? selected}
        topicNumber={state.current?.number ?? null}
      />
      <details className="mt-6">
        <summary>
          История позиций ({state.history.length}) — смена книги не удаляет её
        </summary>
        <ol>
          {state.history.map((p, i) => (
            <li className="py-3 border-b border-line" key={i}>
              <button
                className="underline text-left"
                onClick={() => setState((s) => moveTo(s, p))}
              >
                {books.find((b) => b.id === p.bookId)?.grade} класс · {p.topic}{" "}
                · четверть {p.quarter}
              </button>
              <p>{labels[mastery(state, p.bookId, p.topic)]}</p>
            </li>
          ))}
        </ol>
      </details>
      <p className="content-note">
        История хранится только в этом браузере, без облачной синхронизации.
        Позиция класса от учителя пока не подключена; задания класса находятся
        ниже.
      </p>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
