"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { editorialText } from "@/lib/editorial-i18n";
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
  const { state: appState } = useStore();
  const locale = appState.locale;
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
        } else setError(editorialText(locale, "catalogue.0"));
      }
    } catch {
      setError(editorialText(locale, "catalogue.1"));
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready && !error)
      try {
        localStorage.setItem("til-trajectory-v1", JSON.stringify(state));
      } catch {
        setError(editorialText(locale, "catalogue.2"));
      }
  }, [state, ready, error]);
  useEffect(() => {
    if (ready && !error)
      try {
        localStorage.setItem("til-catalogue-selected-v1", selected);
      } catch {
        setError(editorialText(locale, "catalogue.3"));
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
      (number
        ? `${locale === "kk" ? "Тақырып" : locale === "en" ? "Topic" : "Тема"} ${number}`
        : page
          ? `${locale === "kk" ? "Бет" : locale === "en" ? "Page" : "Страница"} ${page}`
          : "");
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
    unknown: editorialText(locale, "catalogue.4"),
    "previously-studied": editorialText(locale, "catalogue.5"),
    "review-needed": editorialText(locale, "catalogue.6"),
    "task-confirmed": editorialText(locale, "catalogue.7"),
  };
  return (
    <section
      className="mt-10 border-b border-line pb-10"
      aria-label={editorialText(locale, "catalogue.8")}
    >
      <p className="eyebrow">{editorialText(locale, "catalogue.9")}</p>
      <h2 className="text-3xl font-semibold mt-3">
        {editorialText(locale, "catalogue.10")}
      </h2>
      <p className="notice mt-5">{editorialText(locale, "catalogue.11")}</p>
      <div className="grid sm:grid-cols-2 gap-4 mt-5">
        <label className="field">
          {editorialText(locale, "catalogue.12")}
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="field">
          {editorialText(locale, "catalogue.13")}
          <select
            aria-label={editorialText(locale, "catalogue.13")}
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
          >
            <option value="">{editorialText(locale, "catalogue.14")}</option>
            {Array.from({ length: 11 }, (_, i) => (
              <option key={i + 1}>{i + 1}</option>
            ))}
          </select>
        </label>
        <label className="field">
          {editorialText(locale, "catalogue.15")}
          <select value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="">{editorialText(locale, "catalogue.16")}</option>
            {["Қазақ тілі", "Қазақ әдебиеті", "Қазақ тілі мен әдебиеті"].map(
              (s) => (
                <option key={s}>{s}</option>
              ),
            )}
          </select>
        </label>
        <label className="field">
          {editorialText(locale, "catalogue.17")}
          <select value={medium} onChange={(e) => setMedium(e.target.value)}>
            <option value="">{editorialText(locale, "catalogue.18")}</option>
            <option value="kk">Қазақша</option>
            <option value="ru">Русский</option>
          </select>
        </label>
        <label className="field">
          {editorialText(locale, "catalogue.19")}
          <select value={track} onChange={(e) => setTrack(e.target.value)}>
            <option value="">{editorialText(locale, "catalogue.20")}</option>
            <option value="general">
              {editorialText(locale, "catalogue.21")}
            </option>
            <option value="humanities">
              {editorialText(locale, "catalogue.22")}
            </option>
            <option value="stem">
              {editorialText(locale, "catalogue.23")}
            </option>
          </select>
        </label>
      </div>
      <p className="mt-4" role="status">
        {editorialText(locale, "catalogue.24")}
        {filtered.length}
      </p>
      <div
        className="textbook-results mt-3"
        tabIndex={0}
        aria-label={editorialText(locale, "catalogue.25")}
      >
        {filtered.map((b) => (
          <article key={b.id} className="border-b border-line py-5">
            <p className="eyebrow">
              {b.grade} {editorialText(locale, "catalogue.26")}
              {b.year} · {b.medium.toUpperCase()}
            </p>
            <h3 className="text-xl font-semibold mt-2">{b.title}</h3>
            <p>{b.authors.join(", ")}</p>
            <p className="text-ink2">
              {b.publisher} ·{" "}
              {b.track === "humanities"
                ? editorialText(locale, "catalogue.22")
                : b.track === "stem"
                  ? editorialText(locale, "catalogue.23")
                  : locale === "kk"
                    ? "Жалпы"
                    : locale === "en"
                      ? "General"
                      : "Общее"}{" "}
              {b.parts.length
                ? `· ${locale === "kk" ? "бөлімдер" : locale === "en" ? "parts" : "части"} ${b.parts.join(", ")}`
                : ""}
            </p>
            <div className="flex flex-wrap gap-4 mt-3">
              <button
                type="button"
                className="btn-3d px-4 py-2"
                aria-pressed={selected === b.id}
                onClick={() => setSelected(b.id)}
              >
                {selected === b.id
                  ? editorialText(locale, "catalogue.27")
                  : editorialText(locale, "catalogue.28")}
              </button>
              <a
                className="underline"
                href={b.officialUrl}
                target="_blank"
                rel="noreferrer"
              >
                {editorialText(locale, "catalogue.29")}
              </a>
              {b.electronicUrl && (
                <a
                  className="underline"
                  href={b.electronicUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {editorialText(locale, "catalogue.30")}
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
          {editorialText(locale, "catalogue.31")}
        </h3>
        <p className="mt-3">
          {editorialText(locale, "catalogue.32")}
          {book.grade} {editorialText(locale, "catalogue.33")}
          {book.title} · {book.authors.join(", ")} · {book.year}
        </p>
        <p className="content-note">{editorialText(locale, "catalogue.34")}</p>
        <div className="grid sm:grid-cols-2 gap-4 mt-5">
          <label className="field">
            {editorialText(locale, "catalogue.35")}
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
            {editorialText(locale, "catalogue.36")}
            <input
              maxLength={300}
              value={section}
              onChange={(e) => setSection(e.target.value)}
            />
          </label>
          <label className="field">
            {editorialText(locale, "catalogue.37")}
            <input
              type="number"
              min={1}
              max={9999}
              value={number}
              onChange={(e) => setNumber(e.target.value)}
            />
          </label>
          <label className="field">
            {editorialText(locale, "catalogue.38")}
            <input
              type="number"
              min={1}
              max={9999}
              value={page}
              onChange={(e) => setPage(e.target.value)}
            />
          </label>
          <label className="field sm:col-span-2">
            {editorialText(locale, "catalogue.39")}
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
            {editorialText(locale, "catalogue.40")}
          </button>
          <button
            type="button"
            className="underline"
            onClick={() => setHelp(!help)}
          >
            {editorialText(locale, "catalogue.41")}
          </button>
        </div>
        {help && (
          <p className="notice mt-4">{editorialText(locale, "catalogue.42")}</p>
        )}
      </form>
      {state.current && (
        <section
          className="mt-8 border-t border-line pt-6"
          aria-label={editorialText(locale, "catalogue.43")}
        >
          <p className="eyebrow">{editorialText(locale, "catalogue.44")}</p>
          <h3 className="text-2xl mt-3">{state.current.topic}</h3>
          <p>
            {books
              .find((b) => b.id === state.current!.bookId)
              ?.authors.join(", ")}{" "}
            {editorialText(locale, "catalogue.45")}
            {state.current.quarter} · {state.current.section}
          </p>
          <p className="mt-3">
            {editorialText(locale, "catalogue.46")}{" "}
            {labels[mastery(state, state.current.bookId, state.current.topic)]}
          </p>
          <p className="content-note">
            {editorialText(locale, "catalogue.47")}
          </p>
          <label className="field mt-4">
            {editorialText(locale, "catalogue.48")}
            <select
              value={state.mode}
              onChange={(e) =>
                setState((s) => ({
                  ...s,
                  mode: e.target.value as Trajectory["mode"],
                }))
              }
            >
              <option value="independent">
                {editorialText(locale, "catalogue.49")}
              </option>
              <option value="school-sync">
                {editorialText(locale, "catalogue.50")}
              </option>
              <option value="assignments">
                {editorialText(locale, "catalogue.51")}
              </option>
            </select>
          </label>
          <div className="flex flex-wrap gap-4 mt-4">
            <button
              className="underline"
              onClick={() =>
                setState((s) => selfReport(s, "previously-studied"))
              }
            >
              {editorialText(locale, "catalogue.52")}
            </button>
            <button
              className="underline"
              onClick={() => setState((s) => selfReport(s, "review-needed"))}
            >
              {editorialText(locale, "catalogue.6")}
            </button>
            <button
              className="underline"
              onClick={() => {
                setDiagnostic(!diagnostic);
                setChecked(false);
              }}
            >
              {editorialText(locale, "catalogue.53")}
            </button>
          </div>
        </section>
      )}
      {diagnostic && (
        <section
          className="mt-6"
          aria-label={editorialText(locale, "catalogue.54")}
        >
          <h3 className="text-xl font-semibold">
            {editorialText(locale, "catalogue.55")}
          </h3>
          <p>{editorialText(locale, "catalogue.56")}</p>
          {[
            {
              id: "locative",
              prompt: editorialText(locale, "catalogue.57"),
              options: ["кітапхана", "кітапханада", "кітапханадан"],
            },
            {
              id: "possessive",
              prompt: editorialText(locale, "catalogue.58"),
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
                <option value="">
                  {editorialText(locale, "catalogue.59")}
                </option>
                {q.options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
                <option value="skip">
                  {editorialText(locale, "catalogue.60")}
                </option>
              </select>
            </label>
          ))}
          <button
            className="btn-3d px-4 py-3 mt-4"
            onClick={() => setChecked(true)}
          >
            {editorialText(locale, "catalogue.61")}
          </button>
          {checked && (
            <ul className="mt-4">
              {diagnose(answers).map((r) => (
                <li className="border-b border-line py-4" key={r.id}>
                  <strong>
                    {r.label}:{" "}
                    {r.result === "unknown"
                      ? editorialText(locale, "catalogue.62")
                      : r.result === "confirmed"
                        ? editorialText(locale, "catalogue.63")
                        : editorialText(locale, "catalogue.64")}
                  </strong>
                  {r.result === "gap" && (
                    <p>
                      {editorialText(locale, "catalogue.65")}
                      {r.practice} {editorialText(locale, "catalogue.66")}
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
          {editorialText(locale, "catalogue.67")}
          {state.history.length}
          {editorialText(locale, "catalogue.68")}
        </summary>
        <ol>
          {state.history.map((p, i) => (
            <li className="py-3 border-b border-line" key={i}>
              <button
                className="underline text-left"
                onClick={() => setState((s) => moveTo(s, p))}
              >
                {books.find((b) => b.id === p.bookId)?.grade}{" "}
                {editorialText(locale, "catalogue.33")}
                {p.topic} {editorialText(locale, "catalogue.45")}
                {p.quarter}
              </button>
              <p>{labels[mastery(state, p.bookId, p.topic)]}</p>
            </li>
          ))}
        </ol>
      </details>
      <p className="content-note">{editorialText(locale, "catalogue.69")}</p>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
