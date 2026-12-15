"use client";
import { useEffect, useMemo, useState } from "react";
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
const display: Record<string, string> = {
  Unknown: "Нет данных",
  "Previously Studied": "Изучал(а) ранее",
  Developing: "Формируется",
  "Needs Review": "Рекомендуется повторить",
  "Demonstrated Mastery": "Устойчиво продемонстрировано",
};
export default function EngineWorkspace({
  bookId,
  topicNumber,
}: {
  bookId: string;
  topicNumber: number | null;
}) {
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
        else setError("Данные знаний не распознаны и не перезаписаны.");
      }
    } catch {
      setError("Хранилище знаний недоступно.");
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready && !error)
      try {
        localStorage.setItem("til-engine-knowledge-v1", JSON.stringify(k));
      } catch {
        setError("Не удалось сохранить результаты.");
      }
  }, [k, ready, error]);
  useEffect(() => {
    setLesson(null);
    setMessage("");
    new BrowserContentCache(localStorage)
      .list(bookId)
      .then(setSaved)
      .catch(() => setError("Локальный кеш недоступен."));
  }, [bookId, topicNumber]);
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
    setBusy(true);
    try {
      const { data, error: e } = await supabase.functions.invoke(
        "curriculum-lesson",
        {
          body: {
            curriculumId: c.id,
            version: c.version,
            topicId: path.current.id,
            language: "ru",
          },
        },
      );
      if (e) throw e;
      if (data.lesson) {
        const returned = contextSchema.parse(data.context);
        if (
          returned.bookId !== bookId ||
          returned.curriculumVersion !== c.version ||
          returned.topicId !== path.current.id
        )
          throw Error("Несовпадение контекста");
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
          setSaved(await cache.list(bookId));
        }
        if (
          parsed.topicId !== path.current.id ||
          parsed.curriculumVersion !== c.version
        )
          throw Error("Несовпадение контекста");
        setLesson(parsed);
        setMessage(
          data.review_status === "human-approved"
            ? "Материал принят преподавателем."
            : "Черновик. Автоматическая проверка не заменяет методическую.",
        );
      } else
        setMessage("Материал поставлен в очередь. Повторите запрос позже.");
    } catch {
      setMessage(
        "Материал не получен: проверьте подключение, доступ, подтверждённую программу и настройки серверного ИИ.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <section
      className="mt-8 border-t border-line pt-6"
      aria-label="TIL Adaptive Curriculum Engine"
    >
      <p className="eyebrow">TIL ADAPTIVE CURRICULUM ENGINE</p>
      <h3 className="text-2xl font-semibold mt-3">
        Маршрут по данным. Практика по знаниям.
      </h3>
      <p className="notice mt-4">
        {c
          ? "Загружена проверенная структура выбранного издания."
          : "Для выбранного издания нет опубликованного проверенного оглавления. Годовая структура и соответствие теме не выдумываются. Ручная школьная позиция выше сохраняется независимо от знаний."}
      </p>
      {c && (
        <details className="mt-4">
          <summary>
            Структура программы (
            {c.coverage === "full-year" ? "полный год" : "частичная"}) · версия{" "}
            {c.version}
          </summary>
          {annualStructure(c).map((q) => (
            <section key={String(q.quarter)}>
              <h4>
                {q.quarter
                  ? `Четверть ${q.quarter}`
                  : "Четверть не подтверждена"}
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
            ? `Текущая тема: ${path.current.title}. Рекомендуется диагностика опор: ${path.diagnostic.length}. Следующих тем: ${path.upcoming.length}. Доступ не блокируется.`
            : "Тема в проверенной программе не найдена или ожидает проверки."}
        </p>
      )}
      <button
        className="btn-3d px-4 py-3 mt-4"
        disabled={busy || !supabase || path?.status !== "ready"}
        onClick={requestLesson}
      >
        {busy ? "Подготовка…" : "Запросить материал через сервер"}
      </button>
      <p className="content-note">
        {supabase
          ? "Генерация требует проверенной программы и серверного разрешения; черновики доступны преподавателю."
          : "Облачный адаптер не подключён. ИИ-генерация недоступна. Детерминированная практика работает без него."}
      </p>
      <p role="status">{message}</p>
      {saved.length > 0 && (
        <details className="mt-4">
          <summary>
            Ранее сохранённые материалы ({saved.length}) · доступны без ИИ
          </summary>
          {saved.map((e) => (
            <button
              className="underline block py-2"
              key={e.key}
              onClick={() => {
                setLesson(e.lesson);
                setMessage(
                  "Локальная копия; версия " +
                    e.context.curriculumVersion +
                    ". Актуальный статус проверки уточняйте у преподавателя.",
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
          <summary>{lesson.title} · материал</summary>
          <p>{lesson.introduction}</p>
          <p>{lesson.theory}</p>
          <p>{lesson.grammar}</p>
          <h4 className="font-semibold mt-4">Цели</h4>
          <ul>
            {lesson.objectiveIds.map((id) => (
              <li key={id}>
                {id} ·{" "}
                {c?.objectives.find((o) => o.id === id)?.text ??
                  "Формулировка доступна в версии программы материала."}
              </li>
            ))}
          </ul>
          <h4 className="font-semibold mt-4">Сөздік / Словарь</h4>
          <dl>
            {lesson.vocabulary.map((v, i) => (
              <div key={i}>
                <dt className="font-semibold">{v.term}</dt>
                <dd>{v.meaning}</dd>
              </div>
            ))}
          </dl>
          <h4 className="font-semibold mt-4">Примеры</h4>
          <ul>
            {lesson.examples.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
          <p>
            Сценарий для чтения преподавателем, не аудиозапись:{" "}
            {lesson.listening.script}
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
              <p className="content-note">Критерии: {t.criteria}</p>
              <details>
                <summary>Ответ и объяснение</summary>
                {t.answers.join("; ")} — {t.explanation}
              </details>
            </article>
          ))}
        </details>
      )}
      <h4 className="text-xl font-semibold mt-6">
        Граф опор и короткая практика
      </h4>
      <p className="content-note">
        Авторская методическая модель TIL, ожидает экспертной проверки. Это не
        оглавление учебника {books.find((b) => b.id === bookId)?.grade} класса и
        не доказанное соответствие выбранной школьной теме. Выберите опору
        самостоятельно.
      </p>
      <label className="field mt-4">
        Опора для практики
        <select
          aria-label="Опора для практики"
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
      <p className="content-note">
        Один верный ответ не означает освоения. Повтор того же задания не
        создаёт независимого подтверждения; смена учебника сохраняет общие
        навыки.
      </p>
      {recommendations.map((r) => (
        <details key={r.skillId} className="mt-4" open={r.skillId === skill}>
          <summary>
            {graph.nodes.get(r.skillId)!.label} · {r.reason}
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
                  `${correct ? "Верно." : "Есть ошибка."} ${item.explanation}`,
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
                  <option value="">Не отвечено — нет данных</option>
                  {item.choices.map((choice) => (
                    <option key={choice}>{choice}</option>
                  ))}
                </select>
              </label>
              <button
                disabled={!ready || !responses[item.id]}
                className="underline mt-3"
              >
                Проверить короткое задание
              </button>
            </form>
          ))}
        </details>
      ))}
      <p role="status" className="mt-4">
        {feedback}
      </p>
      <p className="content-note">
        Знания сохраняются в этом браузере отдельно от школьной позиции. Имена и
        контакты не требуются. Автоматическая генерация и предварительная
        загрузка сейчас не запускаются.
      </p>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
