"use client";
import { useEffect, useState, useMemo } from "react";
import { z } from "zod";
import { useStore } from "@/lib/store";
import { editorialText } from "@/lib/editorial-i18n";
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
  const interfaceLocale = useStore().state.locale;

  const {
    state: { locale },
  } = useStore();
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
      setError(editorialText(locale, "school-ui.0"));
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
      setError(editorialText(locale, "school-ui.1"));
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
      aria-label={editorialText(locale, "school-ui.3")}
    >
      <h3 className="text-2xl font-semibold">
        {editorialText(locale, "school-ui.4")}
      </h3>
      <p className="notice mt-3">{editorialText(locale, "school-ui.5")}</p>
      {originalCourse && (
        <div className="mt-5">
          <p className="notice">{editorialText(locale, "school-ui.6")}</p>
          <label className="field mt-3">
            {editorialText(locale, "school-ui.7")}
            <select
              aria-label={editorialText(interfaceLocale, "interface.26")}
              value={saved.lessonId}
              onChange={(e) => open(e.target.value)}
            >
              <option value="">{editorialText(locale, "school-ui.8")}</option>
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
            {editorialText(locale, "school-ui.9")}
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
            {editorialText(locale, "school-ui.10")}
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
            {editorialText(locale, "school-ui.11")}
          </button>
        </div>
      )}
      {!originalCourse &&
        mode === "book" &&
        (exact ? (
          <>
            <p>
              {selectedBook?.title} · {selectedBook?.grade}
              {editorialText(locale, "school-ui.12")} {edition?.publisher} ·{" "}
              {edition?.year}. {edition?.authors.join(", ")}.
            </p>
            <p className="content-note">
              {editorialText(locale, "school-ui.13")}
            </p>
            <p className="content-note">
              {locale === "kk"
                ? "Тақырыптар ішінара расталған; толық мазмұн емес."
                : locale === "ru"
                  ? "Частично подтверждённые заголовки, не полное оглавление."
                  : "Partially confirmed headings, not complete contents."}
            </p>
            {edition!.parts.map((p) => (
              <p key={p.part}>
                <a
                  className="underline"
                  href={p.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  {editorialText(locale, "school-ui.14")} {p.part}{" "}
                  {editorialText(locale, "school-ui.15")}
                </a>{" "}
                · ISBN {p.isbn} ·{" "}
                {p.pages ?? editorialText(locale, "school-ui.16")}
                {editorialText(locale, "school-ui.17")}
              </p>
            ))}
            <label className="field mt-4">
              {editorialText(locale, "school-ui.18")}
              <select
                value={saved.lessonId}
                onChange={(e) => open(e.target.value)}
              >
                <option value="">
                  {editorialText(locale, "school-ui.19")}
                </option>
                {available.map((l) => (
                  <option key={l.id} value={l.id}>
                    {editorialText(locale, "school-ui.14")} {l.part} ·{" "}
                    {l.numbers.length
                      ? l.numbers.join("–")
                      : editorialText(locale, "school-ui.20")}{" "}
                    · {l.title}
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : (
          <p className="mt-4">{editorialText(locale, "school-ui.21")}</p>
        ))}
      {mode === "program" && (
        <div className="mt-4">
          {programEligible ? (
            <>
              <p>
                {editorialText(locale, "school-ui.22")}{" "}
                <a
                  className="underline"
                  href={route.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {editorialText(locale, "school-ui.23")}
                </a>
                {editorialText(locale, "school-ui.24")}
              </p>
              <ul>
                {route.units.map((u) => (
                  <li className="py-2" key={u.id}>
                    {u.quarter} {editorialText(locale, "school-ui.25")}{" "}
                    {u.title}
                    {programUnitLessonIds[u.id] ? (
                      <button
                        type="button"
                        className="underline ml-3"
                        onClick={() => open(programUnitLessonIds[u.id])}
                      >
                        {editorialText(locale, "school-ui.26")}
                      </button>
                    ) : (
                      <span className="text-ink2">
                        {" "}
                        {editorialText(locale, "school-ui.27")}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p>{editorialText(locale, "school-ui.28")}</p>
          )}
        </div>
      )}
      {mode === "private" && (
        <div className="mt-4">
          <p>{editorialText(locale, "school-ui.29")}</p>
          <p className="content-note">
            {editorialText(locale, "school-ui.30")}
          </p>
          <label className="field mt-3">
            {editorialText(locale, "school-ui.31")}
            <select
              value={saved.privateOrigin}
              onChange={(e) =>
                setSaved((s) => ({
                  ...s,
                  privateOrigin: e.target.value as "private" | "teacher",
                }))
              }
            >
              <option value="private">
                {editorialText(locale, "school-ui.32")}
              </option>
              <option value="teacher">
                {editorialText(locale, "school-ui.33")}
              </option>
            </select>
          </label>
          <PrivateTocReader onText={setImportText} />
          <label className="field">
            {editorialText(locale, "school-ui.34")}
            <input
              type="file"
              accept=".txt,text/plain"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                if (f.size > 100000) {
                  setError(editorialText(locale, "school-ui.35"));
                  return;
                }
                setImportText(await f.text());
              }}
            />
          </label>
          <label className="field mt-3">
            {editorialText(locale, "school-ui.36")}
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
                setError(editorialText(locale, "school-ui.37"));
                return;
              }
              setSaved((s) => ({ ...s, privateTopics: topics }));
              setError("");
            }}
          >
            {editorialText(locale, "school-ui.38")}
          </button>
          {saved.privateTopics.length > 0 && (
            <label className="field mt-4">
              {editorialText(locale, "school-ui.39")}
              <select
                value={privateTopic}
                onChange={(e) => {
                  setPrivateTopic(e.target.value);
                  setDraft("");
                  open("");
                }}
              >
                <option value="">
                  {editorialText(locale, "school-ui.40")}
                </option>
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
              {editorialText(locale, "school-ui.41")} {privateTopic}
              {editorialText(locale, "school-ui.42")}
            </p>
          )}
        </div>
      )}
      <details className="mt-4">
        <summary>{editorialText(locale, "school-ui.43")}</summary>
        <label className="field mt-3">
          {editorialText(locale, "school-ui.44")}
          <input
            maxLength={500}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
        </label>
        <p>{editorialText(locale, "school-ui.45")}</p>
        {draft.trim() && (
          <p>
            {editorialText(locale, "school-ui.46")} {draft}
            {editorialText(locale, "school-ui.47")}
          </p>
        )}
      </details>
      {requestedTitle && (
        <div className="notice mt-4">
          <p>
            {editorialText(locale, "school-ui.48")} {selectedBook?.grade}
            {editorialText(locale, "school-ui.49")} {selectedBook?.subject}
            {editorialText(locale, "school-ui.50")}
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
              {editorialText(locale, "school-ui.51")} {personal.match.title}
            </button>
          ) : (
            <>
              <p>{editorialText(locale, "school-ui.52")}</p>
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
          {editorialText(locale, "school-ui.53")}
          <select value={saved.lessonId} onChange={(e) => open(e.target.value)}>
            <option value="">{editorialText(locale, "school-ui.54")}</option>
            {available.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title} · {l.grade} {editorialText(locale, "school-ui.55")}
              </option>
            ))}
          </select>
        </label>
      )}
      {ready && lesson && (
        <article
          className="mt-6 border-t border-line pt-5"
          aria-label={editorialText(locale, "school-ui.56")}
        >
          <p className="eyebrow">
            {originalCourse
              ? editorialText(locale, "school-ui.57")
              : mode === "program"
                ? editorialText(locale, "school-ui.58")
                : mode === "book"
                  ? editorialText(locale, "school-ui.59")
                  : saved.privateOrigin === "teacher"
                    ? editorialText(locale, "school-ui.60")
                    : editorialText(locale, "school-ui.61")}{" "}
            {editorialText(locale, "school-ui.62")}
          </p>
          <h4 className="text-2xl mt-3">{lesson.title}</h4>
          <p>
            {lesson.section} ·{" "}
            {saved.completed.includes(lesson.id)
              ? editorialText(locale, "school-ui.63")
              : editorialText(locale, "school-ui.64")}
          </p>
          <details className="mt-3">
            <summary>{editorialText(locale, "school-ui.65")}</summary>
            <a
              className="underline"
              href={lesson.source}
              target="_blank"
              rel="noreferrer"
            >
              {lesson.teaching
                ? editorialText(locale, "school-ui.66")
                : lesson.bookId === route.id
                  ? editorialText(locale, "school-ui.67")
                  : editorialText(locale, "school-ui.68")}
            </a>
            <p>{editorialText(locale, "school-ui.69")}</p>
            <ul>
              {lesson.learningGoals.map((g) => (
                <li key={g}>
                  {g}{" "}
                  {lesson.teaching
                    ? editorialText(locale, "school-ui.70")
                    : editorialText(locale, "school-ui.71")}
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
              aria-label={editorialText(interfaceLocale, "interface.27")}
            >
              <p>{lesson.teaching.introduction}</p>
              <ol className="list-decimal pl-5">
                {lesson.teaching.stages.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
              <p className="content-note">
                {editorialText(locale, "school-ui.72")}{" "}
                {lesson.teaching.prerequisites.join(", ") ||
                  editorialText(locale, "school-ui.73")}
                {editorialText(locale, "school-ui.74")}
              </p>
            </section>
          )}
          <h5 className="text-xl font-semibold mt-5">
            {editorialText(locale, "school-ui.75")}
          </h5>
          <p>
            {lesson.learningGoals.length
              ? lesson.learningGoals.join("; ")
              : editorialText(locale, "school-ui.76")}
          </p>
          <dl>
            {lesson.vocabulary.map(([term, meaning]) => (
              <div key={term} className="mt-2">
                <dt className="font-semibold">{term}</dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
          <h5 className="text-xl font-semibold mt-5">
            {editorialText(locale, "school-ui.77")}
          </h5>
          <p className="mt-3 leading-relaxed">{lesson.text}</p>
          <h5 className="text-xl font-semibold mt-5">
            {editorialText(locale, "school-ui.78")}
          </h5>
          <p>{lesson.teaching?.theory ?? lesson.grammar}</p>
          {lesson.teaching && (
            <div className="mt-3">
              <h6 className="font-semibold">
                {editorialText(locale, "school-ui.79")}
              </h6>
              <ul>
                {lesson.teaching.examples.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <details className="mt-3">
                <summary>{editorialText(locale, "school-ui.80")}</summary>
                <ul>
                  {lesson.teaching.pitfalls.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </details>
            </div>
          )}
          <h5 className="text-xl font-semibold mt-5">
            {editorialText(locale, "school-ui.81")}
          </h5>
          {lesson.dialogue.map((s, i) => (
            <p key={i}>{s}</p>
          ))}
          <p className="content-note">
            {editorialText(locale, "school-ui.82")}
          </p>
          <SchoolAudio
            key={lesson.id}
            text={lesson.text}
            vocabulary={lesson.vocabulary}
            dialogue={lesson.dialogue}
          />
          <h5 className="text-xl font-semibold mt-5">
            {editorialText(locale, "school-ui.83")}
          </h5>
          <p>{editorialText(locale, "school-ui.84")}</p>
          {allQuestions.map((q, i) => (
            <label key={q.id} className="field mt-4">
              {i + 1}. {q.prompt}
              <select
                value={saved.answers[q.id] ?? ""}
                onChange={(e) => answer(q.id, e.target.value)}
              >
                <option value="">
                  {editorialText(locale, "school-ui.85")}
                </option>
                {q.choices.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              {checked && (
                <span role="status">
                  {normalizeSchoolAnswer(saved.answers[q.id] ?? "") ===
                  normalizeSchoolAnswer(q.answer)
                    ? editorialText(locale, "school-ui.86")
                    : editorialText(locale, "school-ui.87")}{" "}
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
            {editorialText(locale, "school-ui.88")}
          </button>
          {checked && (
            <p role="status">
              {editorialText(locale, "school-ui.89")} {correct} /{" "}
              {allQuestions.length}
              {editorialText(locale, "school-ui.90")}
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
            {editorialText(locale, "school-ui.91")}
          </button>
          <h5 className="text-xl font-semibold mt-5">
            {editorialText(locale, "school-ui.92")}
          </h5>
          <p>{lesson.writing}</p>
          <label className="field mt-3">
            {editorialText(locale, "school-ui.93")}
            <textarea
              rows={7}
              maxLength={10000}
              value={written}
              onChange={(e) => answer(`${lesson.id}-writing`, e.target.value)}
            />
          </label>
          <h5 className="text-xl font-semibold mt-5">
            {editorialText(locale, "school-ui.94")}
          </h5>
          <p>{lesson.speaking}</p>
          <label className="field mt-3">
            {editorialText(locale, "school-ui.95")}
            <textarea
              rows={4}
              maxLength={10000}
              value={oral}
              onChange={(e) => answer(`${lesson.id}-speaking`, e.target.value)}
            />
          </label>
          <details className="mt-4">
            <summary>{editorialText(locale, "school-ui.96")}</summary>
            <p>{lesson.model}</p>
            <ul>
              {lesson.teaching ? (
                lesson.teaching.rubric.map((x) => <li key={x}>{x}</li>)
              ) : (
                <>
                  <li>{editorialText(locale, "school-ui.97")}</li>
                  <li>{editorialText(locale, "school-ui.98")}</li>
                  <li>{editorialText(locale, "school-ui.99")}</li>
                  <li>{editorialText(locale, "school-ui.100")}</li>
                </>
              )}
            </ul>
            <p>{editorialText(locale, "school-ui.101")}</p>
          </details>
          {lesson.teaching && (
            <section className="mt-5">
              <h5 className="text-xl font-semibold">
                {editorialText(locale, "school-ui.102")}
              </h5>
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
            {editorialText(locale, "school-ui.103")}
          </button>
          <p className="content-note">
            {editorialText(locale, "school-ui.104")}{" "}
            {lesson.teaching?.writingMinimum ?? 100}
            {editorialText(locale, "school-ui.105")}
          </p>
          {factory && (
            <details className="mt-5">
              <summary>{editorialText(locale, "school-ui.106")}</summary>
              <p>
                {editorialText(locale, "school-ui.107")} {factory.version}
                {editorialText(locale, "school-ui.108")}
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
                  {editorialText(locale, "school-ui.109")}{" "}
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
                    {editorialText(locale, "school-ui.110")}
                  </button>
                </p>
              )}
              {reviewUnits.length > 0 && (
                <button
                  type="button"
                  className="underline py-2"
                  onClick={() => setReviewUnits([])}
                >
                  {editorialText(locale, "school-ui.111")}
                </button>
              )}
              {supplementary.map((q) => (
                <label key={q.id} className="field mt-4">
                  {q.prompt}
                  <select
                    value={saved.answers[q.id] ?? ""}
                    onChange={(e) => answer(q.id, e.target.value)}
                  >
                    <option value="">
                      {editorialText(locale, "school-ui.112")}
                    </option>
                    {q.choices.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  {saved.answers[q.id] && (
                    <span>
                      {normalizeSchoolAnswer(saved.answers[q.id]) ===
                      normalizeSchoolAnswer(q.answer)
                        ? editorialText(locale, "school-ui.86")
                        : editorialText(locale, "school-ui.87")}{" "}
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
                {editorialText(locale, "school-ui.113")}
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
