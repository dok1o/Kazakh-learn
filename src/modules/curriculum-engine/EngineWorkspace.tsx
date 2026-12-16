"use client";
import { useStore } from "@/lib/store";
import { editorialText } from "@/lib/editorial-i18n";
import { useEffect, useMemo, useState, useRef } from "react";
import publications from "../../../data/curriculum/publications.json";
import { BrowserContentCache } from "./browser-cache";
import { contextSchema, validateContent, type CacheEntry } from "./index";
import books from "@/data/education/textbooks.json";
import { supabase } from "@/modules/auth/client";
import {
  annualStructure,
  emptyKnowledge,
  generatePath,
  KnowledgeGraph,
  knowledgeSchema,
  parseCurriculum,
  recommendPractice,
  recordAttempt,
  skillState,
  lessonSchema,
  type Knowledge,
  type Lesson,
} from "./index";
import { referenceGraph, practiceBank } from "./reference";
export default function EngineWorkspace({
  bookId,
  topicNumber,
}: {
  bookId: string;
  topicNumber: number | null;
}) {
  const interfaceLocale = useStore().state.locale;

  const { state: appState } = useStore();
  const locale = appState.locale;
  const display: Record<string, string> = {
    Unknown: editorialText(locale, "engine-ui.0"),
    "Previously Studied": editorialText(locale, "engine-ui.1"),
    Developing: editorialText(locale, "engine-ui.2"),
    "Needs Review": editorialText(locale, "engine-ui.3"),
    "Demonstrated Mastery": editorialText(locale, "engine-ui.4"),
  };
  const requestEpoch = useRef(0);
  useEffect(() => {
    const { data } = supabase?.auth.onAuthStateChange(() => {
      requestEpoch.current++;
      setLesson(null);
      setMessage("");
      setBusy(false);
    }) ?? { data: null };
    return () => {
      requestEpoch.current++;
      data?.subscription.unsubscribe();
    };
  }, []);
  const [saved, setSaved] = useState<CacheEntry[]>([]);
  const [k, setK] = useState<Knowledge>(emptyKnowledge),
    [ready, setReady] = useState(false),
    [error, setError] = useState(""),
    [skill, setSkill] = useState("locative"),
    [responses, setResponses] = useState<Record<string, string>>({}),
    [feedback, setFeedback] = useState(""),
    [lesson, setLesson] = useState<Lesson | null>(null),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const graph = useMemo(() => new KnowledgeGraph(referenceGraph), []);
  const c = useMemo(() => {
    for (const input of publications) {
      const parsed = parseCurriculum(input);
      if (parsed.bookId === bookId && parsed.review.status === "human-approved")
        return parsed;
    }
    return null;
  }, [bookId]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("til-engine-knowledge-v1");
      if (raw) {
        const p = knowledgeSchema.safeParse(JSON.parse(raw));
        if (p.success) setK(p.data);
        else setError(editorialText(locale, "engine-ui.5"));
      }
    } catch {
      setError(editorialText(locale, "engine-ui.6"));
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready && !error)
      try {
        localStorage.setItem("til-engine-knowledge-v1", JSON.stringify(k));
      } catch {
        setError(editorialText(locale, "engine-ui.7"));
      }
  }, [k, ready, error]);
  useEffect(() => {
    const epoch = ++requestEpoch.current;
    setLesson(null);
    setSaved([]);
    setBusy(false);
    setMessage("");
    new BrowserContentCache(localStorage)
      .list(bookId)
      .then((rows) => {
        if (requestEpoch.current === epoch) setSaved(rows);
      })
      .catch(() => {
        if (requestEpoch.current === epoch)
          setError(editorialText(locale, "engine-ui.8"));
      });
    return () => {
      requestEpoch.current++;
    };
  }, [bookId, topicNumber, locale]);
  const now = new Date().toISOString(),
    path =
      c && topicNumber ? generatePath(c, topicNumber, graph, k, now) : null;
  const recommendations = recommendPractice(
    k,
    graph,
    [skill],
    practiceBank,
    now,
  );
  const requestLesson = async () => {
    if (!supabase || !c || !path?.current) return;
    const epoch = requestEpoch.current;
    setBusy(true);
    try {
      const { data, error: e } = await supabase.functions.invoke(
        "curriculum-lesson",
        {
          body: {
            curriculumId: c.id,
            version: c.version,
            topicId: path.current.id,
            language: locale,
          },
        },
      );
      if (epoch !== requestEpoch.current) return;
      if (e) throw e;
      if (data.lesson) {
        const returned = contextSchema.parse(data.context);
        if (
          returned.bookId !== bookId ||
          returned.curriculumVersion !== c.version ||
          returned.topicId !== path.current.id
        )
          throw Error(editorialText(locale, "engine-ui.9"));
        const parsed = validateContent(data.lesson, returned);
        if (data.review_status === "human-approved") {
          const cache = new BrowserContentCache(localStorage);
          await cache.put({
            key: data.key,
            context: returned,
            lesson: parsed,
            technicalStatus: "passed",
            methodologyStatus: "pending-review",
            createdAt: new Date().toISOString(),
          });
          const rows = await cache.list(bookId);
          if (epoch !== requestEpoch.current) return;
          setSaved(rows);
        }
        if (
          parsed.topicId !== path.current.id ||
          parsed.curriculumVersion !== c.version
        )
          throw Error(editorialText(locale, "engine-ui.9"));
        setLesson(parsed);
        setMessage(
          data.review_status === "human-approved"
            ? editorialText(locale, "engine-ui.10")
            : editorialText(locale, "engine-ui.11"),
        );
      } else setMessage(editorialText(locale, "engine-ui.12"));
    } catch {
      if (epoch !== requestEpoch.current) return;
      setMessage(editorialText(locale, "engine-ui.13"));
    } finally {
      if (epoch === requestEpoch.current) setBusy(false);
    }
  };
  return (
    <section
      className="mt-8 border-t border-line pt-6"
      aria-label={editorialText(interfaceLocale, "interface.20")}
    >
      <p className="eyebrow">
        {editorialText(interfaceLocale, "interface.21")}
      </p>
      <h3 className="text-2xl font-semibold mt-3">
        {editorialText(locale, "engine-ui.14")}
      </h3>
      <p className="notice mt-4">
        {c
          ? editorialText(locale, "engine-ui.15")
          : editorialText(locale, "engine-ui.16")}
      </p>
      {c && (
        <details className="mt-4">
          <summary>
            {editorialText(locale, "engine-ui.17")}{" "}
            {c.coverage === "full-year"
              ? editorialText(locale, "engine-ui.18")
              : editorialText(locale, "engine-ui.19")}
            {editorialText(locale, "engine-ui.20")} {c.version}
          </summary>
          {annualStructure(c).map((q) => (
            <section key={String(q.quarter)}>
              <h4>
                {q.quarter
                  ? `${appState.locale === "kk" ? "Тоқсан" : appState.locale === "en" ? "Quarter" : "Четверть"} ${q.quarter}`
                  : editorialText(locale, "engine-ui.21")}
              </h4>
              {q.sections.map((s) => (
                <div key={s.section}>
                  <strong>{s.section}</strong>
                  <ul>
                    {s.topics.map((t) => (
                      <li key={t.id}>
                        {t.number}. {t.title}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          ))}
        </details>
      )}
      {path && (
        <p className="mt-4">
          {path.status === "ready"
            ? locale === "kk"
              ? `Қазіргі тақырып: ${path.current.title}. Ұсынылатын тірек диагностикасы: ${path.diagnostic.length}. Кейінгі тақырыптар: ${path.upcoming.length}. Қолжетімділік шектелмейді.`
              : locale === "en"
                ? `Current topic: ${path.current.title}. Optional prerequisite checks: ${path.diagnostic.length}. Upcoming topics: ${path.upcoming.length}. Access is not blocked.`
                : `Текущая тема: ${path.current.title}. Рекомендуется диагностика опор: ${path.diagnostic.length}. Следующих тем: ${path.upcoming.length}. Доступ не блокируется.`
            : editorialText(locale, "engine-ui.22")}
        </p>
      )}
      <button
        className="btn-3d px-4 py-3 mt-4"
        disabled={busy || !supabase || path?.status !== "ready"}
        onClick={requestLesson}
      >
        {busy
          ? editorialText(locale, "engine-ui.23")
          : editorialText(locale, "engine-ui.24")}
      </button>
      <p className="content-note">
        {supabase
          ? editorialText(locale, "engine-ui.25")
          : editorialText(locale, "engine-ui.26")}
      </p>
      <p role="status">{message}</p>
      {saved.length > 0 && (
        <details className="mt-4">
          <summary>
            {editorialText(locale, "engine-ui.27")} {saved.length}
            {editorialText(locale, "engine-ui.28")}
          </summary>
          {saved.map((e) => (
            <button
              className="underline block py-2"
              key={e.key}
              onClick={() => {
                setLesson(e.lesson);
                setMessage(
                  editorialText(locale, "engine-ui.29") +
                    e.context.curriculumVersion +
                    editorialText(locale, "engine-ui.30"),
                );
              }}
            >
              {e.lesson.title} · {e.context.curriculumVersion}
            </button>
          ))}
        </details>
      )}
      {lesson && (
        <details className="mt-5">
          <summary>
            {lesson.title} {editorialText(locale, "engine-ui.31")}
          </summary>
          <p>{lesson.introduction}</p>
          <p>{lesson.theory}</p>
          <p>{lesson.grammar}</p>
          <h4 className="font-semibold mt-4">
            {editorialText(locale, "engine-ui.32")}
          </h4>
          <ul>
            {lesson.objectiveIds.map((id) => (
              <li key={id}>
                {id} ·{" "}
                {c?.objectives.find((o) => o.id === id)?.text ??
                  editorialText(locale, "engine-ui.33")}
              </li>
            ))}
          </ul>
          <h4 className="font-semibold mt-4">
            {editorialText(locale, "engine-ui.34")}
          </h4>
          <dl>
            {lesson.vocabulary.map((v, i) => (
              <div key={i}>
                <dt className="font-semibold">{v.term}</dt>
                <dd>{v.meaning}</dd>
              </div>
            ))}
          </dl>
          <h4 className="font-semibold mt-4">
            {editorialText(locale, "engine-ui.35")}
          </h4>
          <ul>
            {lesson.examples.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
          <p>
            {editorialText(locale, "engine-ui.36")} {lesson.listening.script}
          </p>
          {[...lesson.tasks, ...lesson.extraPractice].map((t) => (
            <article key={t.id} className="py-3 border-b border-line">
              <h4>{t.skill}</h4>
              <p>{t.question}</p>
              <ul>
                {t.choices.map((choice) => (
                  <li key={choice}>{choice}</li>
                ))}
              </ul>
              <p className="content-note">
                {editorialText(locale, "engine-ui.37")} {t.criteria}
              </p>
              <details>
                <summary>{editorialText(locale, "engine-ui.38")}</summary>
                {t.answers.join("; ")} — {t.explanation}
              </details>
            </article>
          ))}
        </details>
      )}
      <h4 className="text-xl font-semibold mt-6">
        {editorialText(locale, "engine-ui.39")}
      </h4>
      <p className="content-note">
        {editorialText(locale, "engine-ui.40")}{" "}
        {books.find((b) => b.id === bookId)?.grade}{" "}
        {editorialText(locale, "engine-ui.41")}
      </p>
      <label className="field mt-4">
        {editorialText(locale, "engine-ui.42")}
        <select
          aria-label={editorialText(locale, "engine-ui.42")}
          value={skill}
          onChange={(e) => setSkill(e.target.value)}
        >
          {referenceGraph.map((n) => (
            <option value={n.id} key={n.id}>
              {n.label}
            </option>
          ))}
        </select>
      </label>
      <ol className="mt-4">
        {graph.prerequisites([skill]).map((id) => (
          <li key={id}>
            {graph.nodes.get(id)!.label} —{" "}
            {display[skillState(k, id, now).status]}
          </li>
        ))}
      </ol>
      <p className="content-note">{editorialText(locale, "engine-ui.43")}</p>
      {recommendations.map((r) => (
        <details key={r.skillId} className="mt-4" open={r.skillId === skill}>
          <summary>
            {graph.nodes.get(r.skillId)!.label} ·{" "}
            {r.state.status === "Unknown" && r.reason === "No current evidence"
              ? locale === "kk"
                ? "Дерек жоқ"
                : locale === "ru"
                  ? "Нет данных"
                  : r.reason
              : k.teacherReview.includes(r.skillId)
                ? locale === "kk"
                  ? "Мұғалім қайталауды ұсынады"
                  : locale === "ru"
                    ? "Учитель рекомендует повторить"
                    : r.reason
                : r.state.errors.length
                  ? locale === "kk"
                    ? "Соңғы дербес жауаптарда қате бар"
                    : locale === "ru"
                      ? "В последних самостоятельных ответах есть ошибки"
                      : r.reason
                  : r.state.due
                    ? locale === "kk"
                      ? "Аралық қайталау уақыты келді"
                      : locale === "ru"
                        ? "Пора повторить"
                        : r.reason
                    : locale === "kk"
                      ? "Ағымдағы тақырыпқа тірек"
                      : locale === "ru"
                        ? "Опора текущей темы"
                        : r.reason}
          </summary>
          {r.items.map((item) => (
            <form
              className="py-4 border-b border-line"
              key={item.id}
              onSubmit={(e) => {
                e.preventDefault();
                if (!responses[item.id]) return;
                const correct = responses[item.id] === item.answer;
                setK((old) =>
                  recordAttempt(old, {
                    id: crypto.randomUUID(),
                    assessmentId: item.id,
                    skillId: item.skillId,
                    at: new Date().toISOString(),
                    correct,
                    difficulty: item.difficulty,
                    errorType: correct ? null : "affix-or-form-choice",
                    independent: true,
                  }),
                );
                setFeedback(
                  `${correct ? editorialText(locale, "engine-ui.44") : editorialText(locale, "engine-ui.45")} ${item.explanation}`,
                );
              }}
            >
              <label className="field">
                {item.question}
                <select
                  aria-label={item.question}
                  value={responses[item.id] ?? ""}
                  onChange={(e) =>
                    setResponses((old) => ({
                      ...old,
                      [item.id]: e.target.value,
                    }))
                  }
                >
                  <option value="">
                    {editorialText(locale, "engine-ui.46")}
                  </option>
                  {item.choices.map((choice) => (
                    <option key={choice}>{choice}</option>
                  ))}
                </select>
              </label>
              <button
                disabled={!ready || !responses[item.id]}
                className="underline mt-3"
              >
                {editorialText(locale, "engine-ui.47")}
              </button>
            </form>
          ))}
        </details>
      ))}
      <p role="status" className="mt-4">
        {feedback}
      </p>
      <p className="content-note">{editorialText(locale, "engine-ui.48")}</p>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
