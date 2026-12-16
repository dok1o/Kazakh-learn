"use client";
import { useEffect, useState, useMemo } from "react";
import { z } from "zod";
import {
  cachedFactoryLesson,
  confirmedTopicSpecs,
  resolvePersonalTopic,
  programUnitLessonIds,
} from "@/modules/curriculum-engine/lesson-factory";
import {
  targetedPractice,
  exerciseBank,
} from "@/modules/curriculum-engine/exercise-bank";
import PrivateTocReader from "@/modules/curriculum-engine/PrivateTocReader";
import SchoolAudio from "@/modules/curriculum-engine/SchoolAudio";
import books from "@/data/education/textbooks.json";
import route from "@/data/education/route-11.json";
import objectives from "@/data/education/objectives.json";
import {
  schoolLessons,
  normalizeSchoolAnswer,
  schoolEditions,
} from "./school-lessons";
import { schoolScript } from "./school-script";

const savedSchema = z.object({
  version: z.literal(1),
  mode: z.enum(["book", "program", "private"]).default("book"),
  personalTitle: z.string().max(500).default(""),
  selectedPersonalTopic: z.string().max(500).default(""),
  privateOrigin: z.enum(["private", "teacher"]).default("private"),
  lessonId: z.string(),
  seed: z.number().int().min(0).max(100000),
  answers: z.record(z.string(), z.string().max(10000)),
  completed: z.array(z.string()).max(1000),
  privateTopics: z.array(z.string().min(1).max(500)).max(200),
});
type Saved = z.infer<typeof savedSchema>;
const initial: Saved = {
  version: 1,
  mode: "book",
  personalTitle: "",
  selectedPersonalTopic: "",
  privateOrigin: "private",
  lessonId: "",
  seed: 0,
  answers: {},
  completed: [],
  privateTopics: [],
};
export default function SchoolLearning({
  bookId,
  launchLessonId,
}: {
  bookId: string;
  launchLessonId?: string;
}) {
  const [saved, setSaved] = useState<Saved>(initial),
    [ready, setReady] = useState(false),
    [error, setError] = useState(""),
    [checked, setChecked] = useState(false);
  const [mode, setMode] = useState<"book" | "program" | "private">("book"),
    [draft, setDraft] = useState(""),
    [importText, setImportText] = useState(""),
    [privateTopic, setPrivateTopic] = useState("");
  const [reviewUnits, setReviewUnits] = useState<string[]>([]);
  const key = `til-school-learning-v1:${bookId}`;
  useEffect(() => {
    if (
      ready &&
      launchLessonId &&
      schoolLessons.some((l) => l.id === launchLessonId && l.bookId === bookId)
    ) {
      setSaved((s) => ({ ...s, mode: "book", lessonId: launchLessonId }));
      setMode("book");
      setChecked(false);
    }
  }, [ready, launchLessonId, bookId]);
  useEffect(() => {
    setReady(false);
    setSaved(initial);
    setChecked(false);
    setError("");
    setPrivateTopic("");
    setDraft("");
    setImportText("");
    setMode("book");
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = savedSchema.parse(JSON.parse(raw));
        setSaved(parsed);
        setMode(parsed.mode);
        setDraft(parsed.personalTitle);
        setPrivateTopic(parsed.selectedPersonalTopic);
      }
    } catch {
      setError("Сохранение не распознано. Оно не перезаписано.");
    }
    setReady(true);
  }, [key]);
  // Key the component by bookId at the call site: no cross-book writes during hydration.
  useEffect(() => {
    if (!ready || error) return;
    try {
      localStorage.setItem(
        key,
        JSON.stringify(
          savedSchema.parse({
            ...saved,
            mode,
            personalTitle: draft,
            selectedPersonalTopic: privateTopic,
          }),
        ),
      );
    } catch {
      setError(
        "Не удалось сохранить. Скопируйте письменную работу перед закрытием.",
      );
    }
  }, [saved, key, ready, error, mode, draft, privateTopic]);
  const edition = schoolEditions.find((e) => e.bookId === bookId);
  const available = schoolLessons
    .filter((l) =>
      mode === "book"
        ? l.bookId === bookId
        : mode === "program"
          ? l.grade === 11
          : true,
    )
    .sort(
      (a, b) => a.part - b.part || (a.numbers[0] ?? 0) - (b.numbers[0] ?? 0),
    );
  const chosen = available.find((l) => l.id === saved.lessonId);
  const exact = !!edition;
  const originalCourse = /^til-original-grade-(?:[1-9]|10|11)$/.test(bookId);
  const programEligible = route.textbookIds.includes(bookId);
  const lesson =
    exact ||
    originalCourse ||
    (mode === "program" && programEligible) ||
    mode === "private" ||
    draft.trim()
      ? chosen
      : undefined;
  const spec = confirmedTopicSpecs.find((t) => t.id === lesson?.id);
  const factory = useMemo(
    () => (spec ? cachedFactoryLesson(spec) : null),
    [spec],
  );
  const selectedBook = books.find((b) => b.id === bookId);
  const requestedTitle =
    draft.trim() || privateTopic.replace(/^\d+[.)]\s*/, "").trim();
  const personal = resolvePersonalTopic(
    requestedTitle,
    selectedBook?.grade ?? 11,
    selectedBook?.subject ?? "Қазақ тілі мен әдебиеті",
  );
  const mistakes = exerciseBank.filter(
    (q) =>
      saved.answers[q.id] &&
      normalizeSchoolAnswer(saved.answers[q.id]) !==
        normalizeSchoolAnswer(q.answer),
  );
  const supplementary = factory
    ? targetedPractice(
        reviewUnits.length
          ? reviewUnits
          : [...spec!.knowledgeIds, ...factory.prerequisites],
        saved.seed,
        6,
      )
    : [];
  const exercises = lesson?.teaching ? [] : schoolScript(saved.seed);
  const vocabularyQuestions = lesson?.teaching
    ? lesson.vocabulary.map(([term, meaning], i) => ({
        id: `${lesson.id}-vocabulary-${i}`,
        prompt: `«${term}» сөзінің осы сөздіктегі мағынасын таңда.`,
        choices: [
          meaning,
          ...lesson.vocabulary.filter((_, j) => i !== j).map(([, m]) => m),
        ],
        answer: meaning,
        explanation: `${term} — ${meaning}. Сөзді мәтіндегі қолданысымен салыстыр.`,
      }))
    : [];
  const answer = (id: string, value: string) => {
    setSaved((s) => ({ ...s, answers: { ...s.answers, [id]: value } }));
    setChecked(false);
  };
  const open = (id: string) => {
    setSaved((s) => ({ ...s, lessonId: id }));
    setChecked(false);
    setReviewUnits([]);
  };
  const objectiveList = lesson
    ? objectives.filter((o) => lesson.objectiveIds.includes(o.id))
    : [];
  const allQuestions = lesson
    ? [
        ...lesson.questions.map((q, i) => ({ ...q, id: `${lesson.id}-q${i}` })),
        ...exercises,
        ...vocabularyQuestions,
      ]
    : [];
  const correct = allQuestions.filter(
    (q) =>
      normalizeSchoolAnswer(saved.answers[q.id] ?? "") ===
      normalizeSchoolAnswer(q.answer),
  ).length;
  const written = lesson ? (saved.answers[`${lesson.id}-writing`] ?? "") : "";
  const oral = lesson ? (saved.answers[`${lesson.id}-speaking`] ?? "") : "";
  return (
    <section
      className="mt-8 border-t border-line pt-6"
      aria-label="Школьные уроки TIL"
    >
      <h3 className="text-2xl font-semibold">Начать учебный урок</h3>
      <p className="notice mt-3">
        Авторские материалы TIL · методическая проверка ожидается · AI API не
        вызывается. Ответы и работы сохраняются только в этом браузере. Открытые
        задания не получают автоматическую оценку владения языком.
      </p>
      {originalCourse && (
        <div className="mt-5">
          <p className="notice">
            TIL авторлық қосымша курс · Не официальная годовая программа и не
            оглавление учебника · Original supplementary course, editorial grade
            placement; human review pending.
          </p>
          <label className="field mt-3">
            TIL · Тақырып / Тема / Topic
            <select
              aria-label="TIL original course topic"
              value={saved.lessonId}
              onChange={(e) => open(e.target.value)}
            >
              <option value="">Таңдаңыз / Выберите / Choose</option>
              {available.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      {!originalCourse && (
        <div className="flex flex-wrap gap-4 mt-4">
          <button
            type="button"
            className="underline py-3"
            aria-pressed={mode === "book"}
            onClick={() => {
              setMode("book");
              open("");
            }}
          >
            По учебнику
          </button>
          <button
            type="button"
            className="underline py-3"
            aria-pressed={mode === "program"}
            onClick={() => {
              setMode("program");
              open("");
            }}
          >
            По государственной программе
          </button>
          <button
            type="button"
            className="underline py-3"
            aria-pressed={mode === "private"}
            onClick={() => {
              setMode("private");
              open("");
            }}
          >
            Моё оглавление / программа учителя
          </button>
        </div>
      )}
      {!originalCourse &&
        mode === "book" &&
        (exact ? (
          <>
            <p>
              {selectedBook?.title} · {selectedBook?.grade} класс ·{" "}
              {edition?.publisher} · {edition?.year}.{" "}
              {edition?.authors.join(", ")}.
            </p>
            <p className="content-note">
              Подтверждены заголовки и номера ниже, а не полное оглавление.
              Нумерация повторяется в разных частях. Это частичный маршрут по
              темам учебника, не копия его содержания.
            </p>
            <p className="content-note">{edition?.coverage}</p>
            {edition!.parts.map((p) => (
              <p key={p.part}>
                <a
                  className="underline"
                  href={p.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  Часть {p.part}: источник издателя
                </a>{" "}
                · ISBN {p.isbn} · {p.pages ?? "объём требует сверки"} с.
              </p>
            ))}
            <label className="field mt-4">
              Подтверждённая тема учебника
              <select
                value={saved.lessonId}
                onChange={(e) => open(e.target.value)}
              >
                <option value="">Выберите любую тему</option>
                {available.map((l) => (
                  <option key={l.id} value={l.id}>
                    Часть {l.part} ·{" "}
                    {l.numbers.length
                      ? l.numbers.join("–")
                      : "номер не подтверждён"}{" "}
                    · {l.title}
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : (
          <p className="mt-4">
            Для этого издания точная структура ещё не подтверждена. Вы можете
            выбрать государственную программу, ввести тему или сохранить личное
            оглавление. Чужой учебник не подставляется автоматически.
          </p>
        ))}
      {mode === "program" && (
        <div className="mt-4">
          {programEligible ? (
            <>
              <p>
                11 класс · Қазақ тілі мен әдебиеті · обучение не на казахском
                языке.{" "}
                <a
                  className="underline"
                  href={route.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  №399, приложение 84
                </a>
                . Это программа, не оглавление выбранного учебника.
              </p>
              <ul>
                {route.units.map((u) => (
                  <li className="py-2" key={u.id}>
                    {u.quarter} четверть · {u.title}
                    {programUnitLessonIds[u.id] ? (
                      <button
                        type="button"
                        className="underline ml-3"
                        onClick={() => open(programUnitLessonIds[u.id])}
                      >
                        Открыть авторский урок по разделу
                      </button>
                    ) : (
                      <span className="text-ink2">
                        {" "}
                        — материал ещё готовится
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p>
              Для этого класса/предмета проверенный программный маршрут ещё не
              подключён. Программа 11 класса не будет подставлена вместо него.
              Можно ввести личную тему ниже.
            </p>
          )}
        </div>
      )}
      {mode === "private" && (
        <div className="mt-4">
          <p>
            Вставьте оглавление или разрешённый план преподавателя: одна тема на
            строку, до 200 тем. Оно останется личным и не будет опубликовано.
          </p>
          <p className="content-note">
            OCR выполняется локально по вашему запросу. Файлы не отправляются
            внешним сервисам. Не добавляйте имена учеников и другие персональные
            данные.
          </p>
          <label className="field mt-3">
            Источник личного плана
            <select
              value={saved.privateOrigin}
              onChange={(e) =>
                setSaved((s) => ({
                  ...s,
                  privateOrigin: e.target.value as "private" | "teacher",
                }))
              }
            >
              <option value="private">Моё оглавление</option>
              <option value="teacher">План преподавателя</option>
            </select>
          </label>
          <PrivateTocReader onText={setImportText} />
          <label className="field">
            Разрешённый текстовый файл (.txt, UTF-8)
            <input
              type="file"
              accept=".txt,text/plain"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                if (f.size > 100000) {
                  setError("Текстовый файл должен быть меньше 100 КБ.");
                  return;
                }
                setImportText(await f.text());
              }}
            />
          </label>
          <label className="field mt-3">
            Проверить и исправить темы
            <textarea
              rows={7}
              maxLength={100000}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="btn-3d px-4 py-3 mt-3"
            onClick={() => {
              const topics = importText
                .split(/\r?\n/)
                .map((s) => s.trim())
                .filter(Boolean);
              if (topics.length > 200 || topics.some((s) => s.length > 500)) {
                setError("Не более 200 тем, до 500 символов каждая.");
                return;
              }
              setSaved((s) => ({ ...s, privateTopics: topics }));
              setError("");
            }}
          >
            Подтвердить личную структуру
          </button>
          {saved.privateTopics.length > 0 && (
            <label className="field mt-4">
              Текущая тема личного плана
              <select
                value={privateTopic}
                onChange={(e) => {
                  setPrivateTopic(e.target.value);
                  setDraft("");
                  open("");
                }}
              >
                <option value="">Выберите тему</option>
                {saved.privateTopics.map((t, i) => (
                  <option key={i} value={t}>
                    {i + 1}. {t}
                  </option>
                ))}
              </select>
            </label>
          )}
          {privateTopic && (
            <p className="notice">
              Выбрано: {privateTopic}. Это личная тема, а не подтверждённый
              номер учебника. Проверьте предложенное сопоставление и подтвердите
              запуск отдельной кнопкой.
            </p>
          )}
        </div>
      )}
      <details className="mt-4">
        <summary>Указать тему вручную, в том числе №25</summary>
        <label className="field mt-3">
          Название текущей темы
          <input
            maxLength={500}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
        </label>
        <p>
          Если номер не подтверждён, необходимо название. Предыдущие темы не
          засчитываются и не блокируют старт.
        </p>
        {draft.trim() && (
          <p>
            Личная тема: {draft}. Подтвердите предложенный материал только если
            он подходит по содержанию.
          </p>
        )}
      </details>
      {requestedTitle && (
        <div className="notice mt-4">
          <p>
            Класс: {selectedBook?.grade}; предмет: {selectedBook?.subject}.
            Сопоставление по точному названию или проверяемому словарю
            псевдонимов, не AI.
          </p>
          {personal.match ? (
            <button
              type="button"
              className="btn-3d px-4 py-3 mt-3"
              onClick={() => {
                setMode("private");
                open(personal.match!.baseLessonId);
              }}
            >
              Сформировать урок: {personal.match.title}
            </button>
          ) : (
            <>
              <p>
                Достаточного подтверждённого материала для этой темы нет. По
                одному номеру урок не подменяется. Ближайшие доступные темы
                этого класса:
              </p>
              <ul>
                {personal.suggestions.map((t) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      className="underline py-2"
                      onClick={() => {
                        setMode("private");
                        setDraft(t.title);
                        open(t.id);
                      }}
                    >
                      {t.title}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
      {(mode === "private" || draft.trim()) && (
        <label className="field mt-4">
          Подготовленный материал TIL (выбор вручную)
          <select value={saved.lessonId} onChange={(e) => open(e.target.value)}>
            <option value="">Не подменять мою тему</option>
            {available.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title} · {l.grade} класс
              </option>
            ))}
          </select>
        </label>
      )}
      {ready && lesson && (
        <article
          className="mt-6 border-t border-line pt-5"
          aria-label="Открытый школьный урок"
        >
          <p className="eyebrow">
            {originalCourse
              ? "TIL · АВТОРЛЫҚ ҚОСЫМША КУРС"
              : mode === "program"
                ? "МАРШРУТ ПО ПРОГРАММЕ"
                : mode === "book"
                  ? "ТЕМЫ УЧЕБНИКА · ЧАСТИЧНЫЙ МАРШРУТ"
                  : saved.privateOrigin === "teacher"
                    ? "ПЛАН ПРЕПОДАВАТЕЛЯ — ЛОКАЛЬНЫЙ"
                    : "ЛИЧНЫЙ ВЫБОР МАТЕРИАЛА"}{" "}
            · 35–45 МИНУТ
          </p>
          <h4 className="text-2xl mt-3">{lesson.title}</h4>
          <p>
            {lesson.section} ·{" "}
            {saved.completed.includes(lesson.id)
              ? "Работа завершена учеником (не оценка освоения)"
              : "Можно начать без прохождения других тем"}
          </p>
          <details className="mt-3">
            <summary>Цели, источник и ограничения проверки</summary>
            <a
              className="underline"
              href={lesson.source}
              target="_blank"
              rel="noreferrer"
            >
              {lesson.teaching
                ? "TIL авторлық материалы · original source repository"
                : lesson.bookId === route.id
                  ? "Название раздела: официальная программа"
                  : "Заголовок и диапазон уроков: PDF издателя"}
            </a>
            <p>
              Ниже — авторское сопоставление с целями программы, ожидающее
              методической проверки, не официальная привязка издателя.
            </p>
            <ul>
              {lesson.learningGoals.map((g) => (
                <li key={g}>
                  {g}{" "}
                  {lesson.teaching
                    ? "— TIL авторлық мақсаты; мемлекеттік код берілмеген."
                    : "— по введению раздела издателя; код госпрограммы ещё не сопоставлен."}
                </li>
              ))}
              {objectiveList.map((o) => (
                <li key={o.id}>
                  {o.id}: {o.sourceText}
                </li>
              ))}
            </ul>
          </details>
          {lesson.teaching && (
            <section
              className="mt-5 space-y-3"
              aria-label="TIL lesson introduction"
            >
              <p>{lesson.teaching.introduction}</p>
              <ol className="list-decimal pl-5">
                {lesson.teaching.stages.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
              <p className="content-note">
                Тірек білім / Recommended supports:{" "}
                {lesson.teaching.prerequisites.join(", ") ||
                  "Алдыңғы сабақ міндетті емес"}
                . Бұл — ұсыныс, бастауға шектеу емес.
              </p>
            </section>
          )}
          <h5 className="text-xl font-semibold mt-5">
            1. Мақсат пен тірек сөздер
          </h5>
          <p>
            {lesson.learningGoals.length
              ? lesson.learningGoals.join("; ")
              : "Мәтіндегі дерек пен пікірді ажырат; өз ойыңды дәлелде; тілдік үлгіні қолдан."}
          </p>
          <dl>
            {lesson.vocabulary.map(([term, meaning]) => (
              <div key={term} className="mt-2">
                <dt className="font-semibold">{term}</dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
          <h5 className="text-xl font-semibold mt-5">2. Оқылым</h5>
          <p className="mt-3 leading-relaxed">{lesson.text}</p>
          <h5 className="text-xl font-semibold mt-5">3. Тілдік бағдар</h5>
          <p>{lesson.teaching?.theory ?? lesson.grammar}</p>
          {lesson.teaching && (
            <div className="mt-3">
              <h6 className="font-semibold">Үлгілер мен жиі қателер</h6>
              <ul>
                {lesson.teaching.examples.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <details className="mt-3">
                <summary>Қатені түсіну</summary>
                <ul>
                  {lesson.teaching.pitfalls.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </details>
            </div>
          )}
          <h5 className="text-xl font-semibold mt-5">
            4. Диалог және тыңдалымға дайындық
          </h5>
          {lesson.dialogue.map((s, i) => (
            <p key={i}>{s}</p>
          ))}
          <p className="content-note">
            Аудио дайын емес. Қаласаңыз, серіктесіңіз мәтінді оқысын: мәтінді
            жасырып, екі негізгі ойды жазып алыңыз. Оқып орындау тыңдалым
            нәтижесі ретінде бағаланбайды.
          </p>
          <SchoolAudio
            key={lesson.id}
            text={lesson.text}
            vocabulary={lesson.vocabulary}
            dialogue={lesson.dialogue}
          />
          <h5 className="text-xl font-semibold mt-5">
            5. Түсіну және қосымша жаттығулар
          </h5>
          <p>
            Қосымша септік/үндестік тапсырмалары — тірек білімді қайталау, оқу
            мақсаттарының толық бағалауы емес.
          </p>
          {allQuestions.map((q, i) => (
            <label key={q.id} className="field mt-4">
              {i + 1}. {q.prompt}
              <select
                value={saved.answers[q.id] ?? ""}
                onChange={(e) => answer(q.id, e.target.value)}
              >
                <option value="">Жауап таңда</option>
                {q.choices.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              {checked && (
                <span role="status">
                  {normalizeSchoolAnswer(saved.answers[q.id] ?? "") ===
                  normalizeSchoolAnswer(q.answer)
                    ? "Дұрыс."
                    : "Қайталап көр."}{" "}
                  {q.explanation}
                </span>
              )}
            </label>
          ))}
          <button
            type="button"
            className="btn-3d px-4 py-3 mt-4"
            onClick={() => setChecked(true)}
          >
            Жауаптарды тексеру
          </button>
          {checked && (
            <p role="status">
              Осы нұсқада: {correct} / {allQuestions.length}. Бұл — тек жабық
              тапсырмалар нәтижесі.
            </p>
          )}
          <button
            type="button"
            className="underline py-3 ml-4"
            onClick={() => {
              setSaved((s) => ({ ...s, seed: (s.seed + 1) % 100001 }));
              setChecked(false);
            }}
          >
            Жаңа қосымша нұсқа
          </button>
          <h5 className="text-xl font-semibold mt-5">6. Жазылым</h5>
          <p>{lesson.writing}</p>
          <label className="field mt-3">
            Жазбаша жұмыс
            <textarea
              rows={7}
              maxLength={10000}
              value={written}
              onChange={(e) => answer(`${lesson.id}-writing`, e.target.value)}
            />
          </label>
          <h5 className="text-xl font-semibold mt-5">7. Айтылым</h5>
          <p>{lesson.speaking}</p>
          <label className="field mt-3">
            Айтылым жоспары / өз рефлексияң
            <textarea
              rows={4}
              maxLength={10000}
              value={oral}
              onChange={(e) => answer(`${lesson.id}-speaking`, e.target.value)}
            />
          </label>
          <details className="mt-4">
            <summary>Үлгі және өзін-өзі бағалау</summary>
            <p>{lesson.model}</p>
            <ul>
              {lesson.teaching ? (
                lesson.teaching.rubric.map((x) => <li key={x}>{x}</li>)
              ) : (
                <>
                  <li>Нақты тезис пен екі дәлел бар ма?</li>
                  <li>Дерек пен жеке пікірді ажыраттым ба?</li>
                  <li>Тілдік үлгіні орынды қолдандым ба?</li>
                  <li>Басқа көзқарасты құрметтедім бе?</li>
                </>
              )}
            </ul>
            <p>
              Үлгі — жалғыз дұрыс жауап емес. Ашық жұмысты мұғалімге тексерткен
              дұрыс.
            </p>
          </details>
          {lesson.teaching && (
            <section className="mt-5">
              <h5 className="text-xl font-semibold">8. Түзету және қайталау</h5>
              <p>{lesson.teaching.revision}</p>
            </section>
          )}
          <button
            type="button"
            className="btn-3d btn-Forest px-5 py-3 mt-5"
            disabled={
              !checked ||
              correct !== allQuestions.length ||
              written.trim().length <
                (lesson.teaching?.writingMinimum ?? 100) ||
              oral.trim().length < (lesson.teaching?.oralMinimum ?? 30)
            }
            onClick={() =>
              setSaved((s) => ({
                ...s,
                completed: [...new Set([...s.completed, lesson.id])],
              }))
            }
          >
            Жұмысты аяқтадым — сақтау
          </button>
          <p className="content-note">
            Сақтау үшін жабық тапсырмаларды түзетіп, жазбаша жұмыс (кемінде{" "}
            {lesson.teaching?.writingMinimum ?? 100}
            таңба) және айтылым жоспарын (кемінде 30 таңба) толтырыңыз. Бұл
            техникалық толықтық шарты ғана; тіл сапасына автоматты баға
            қойылмайды. Алдыңғы сабақтар автоматты түрде аяқталмайды.
          </p>
          {factory && (
            <details className="mt-5">
              <summary>Lesson Factory: опоры и целевая практика</summary>
              <p>
                Единая база знаний · {factory.version} · методическая проверка
                ожидается. Опоры — рекомендации, а не блокировка темы.
                Оригинальный текст переиспользован, не считается новым
                произведением при каждой сборке.
              </p>
              {factory.explanations.map((x) => (
                <div key={x.knowledgeId} className="mt-3">
                  <strong>{x.knowledgeId}</strong>
                  <p>{x.text}</p>
                  <p>{x.examples.join(" · ")}</p>
                  <p className="content-note">{x.limitations.join(" ")}</p>
                </div>
              ))}
              {mistakes.length > 0 && (
                <p>
                  В выполненных дополнительных заданиях есть ошибки:{" "}
                  {[...new Set(mistakes.map((q) => q.knowledgeId))].join(", ")}.{" "}
                  <button
                    type="button"
                    className="underline py-2"
                    onClick={() =>
                      setReviewUnits([
                        ...new Set(mistakes.map((q) => q.knowledgeId)),
                      ])
                    }
                  >
                    Практика по найденным ошибкам
                  </button>
                </p>
              )}
              {reviewUnits.length > 0 && (
                <button
                  type="button"
                  className="underline py-2"
                  onClick={() => setReviewUnits([])}
                >
                  Вернуться к опорам текущей темы
                </button>
              )}
              {supplementary.map((q) => (
                <label key={q.id} className="field mt-4">
                  {q.prompt}
                  <select
                    value={saved.answers[q.id] ?? ""}
                    onChange={(e) => answer(q.id, e.target.value)}
                  >
                    <option value="">Выберите ответ</option>
                    {q.choices.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  {saved.answers[q.id] && (
                    <span>
                      {normalizeSchoolAnswer(saved.answers[q.id]) ===
                      normalizeSchoolAnswer(q.answer)
                        ? "Дұрыс."
                        : "Қайталап көр."}{" "}
                      {q.explanation}
                    </span>
                  )}
                </label>
              ))}
              <button
                type="button"
                className="underline py-3"
                onClick={() =>
                  setSaved((s) => ({ ...s, seed: (s.seed + 6) % 100001 }))
                }
              >
                Другие целевые задания
              </button>
            </details>
          )}
          <div className="flex flex-wrap gap-3 mt-4">
            {available
              .filter((l) => l.id !== lesson.id)
              .map((l) => (
                <button
                  type="button"
                  key={l.id}
                  className="underline py-2"
                  onClick={() => open(l.id)}
                >
                  {l.title}
                </button>
              ))}
          </div>
        </article>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
