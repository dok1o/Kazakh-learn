"use client";
import { editorialText } from "@/lib/editorial-i18n";
import Dialog from "./Dialog";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Heart,
  CheckCircle2,
  XCircle,
  Flame,
  Zap,
  Timer,
  Target,
  Volume2,
  Bookmark,
} from "lucide-react";
import {
  assessmentEvents,
  appendAttempt,
  summarize,
  attemptSchema,
  type AttemptEvent,
} from "@/modules/assessment/events";
import type { Exercise } from "@/data/curriculum";
import { vocabById } from "@/data/curriculum";
import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { checkTokens, checkTyped, shuffle, speak } from "@/lib/core";
import { AudioButton, Barys, KzWord } from "./ui";

export interface LessonResult {
  xp: number;
  accuracy: number | null;
  correct: number;
  total: number;
  mistakes: string[];
  seconds: number;
}

const KZ_KEYS = ["Ә", "Ғ", "Қ", "Ң", "Ө", "Ұ", "Ү", "Һ", "І"];

export default function LessonPlayer({
  exercises,
  title,
  onExit,
  onFinish,
  finishLabel,
  preview = false,
  sessionKey = title,
}: {
  exercises: Exercise[];
  title: string;
  onExit: () => void;
  onFinish: (r: LessonResult) => React.ReactNode;
  finishLabel?: string;
  preview?: boolean;
  sessionKey?: string;
}) {
  const interfaceLocale = useStore().state.locale;

  const { state, patch, recordEvent, toggleSaved } = useStore();
  const locale = state.locale;
  const tr = (k: Parameters<typeof t>[1]) => t(locale, k);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<"answer" | "feedback" | "done">("answer");
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const [selected, setSelected] = useState<string | number | null>(null);
  const [placed, setPlaced] = useState<string[]>([]);
  const [typed, setTyped] = useState("");
  const [matchSel, setMatchSel] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [missed, setMissed] = useState<Set<string>>(new Set());
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [results, setResults] = useState<AttemptEvent[]>([]);
  const [sessionId, setSessionId] = useState("");
  const [restored, setRestored] = useState(false);
  const [reveal, setReveal] = useState(false);
  const checked = useRef(new Set<string>());
  const advancing = useRef(false);
  useEffect(() => {
    advancing.current = false;
  }, [idx]);
  const translated =
    state.translationMode === "always" ||
    (state.translationMode === "request" && reveal);
  useEffect(() => {
    let draft;
    try {
      draft = JSON.parse(
        sessionStorage.getItem(`til-session:${sessionKey}`) ?? "null",
      );
    } catch {
      /* unavailable */
    }
    if (
      !preview &&
      draft &&
      typeof draft.id === "string" &&
      Number.isInteger(draft.idx) &&
      draft.idx >= 0 &&
      draft.idx < exercises.length &&
      Array.isArray(draft.events) &&
      draft.events.every((e: unknown) => attemptSchema.safeParse(e).success)
    ) {
      setSessionId(draft.id);
      setIdx(draft.idx);
      setResults(draft.events);
      setPhase(draft.phase === "feedback" ? "feedback" : "answer");
      setWasCorrect(draft.wasCorrect);
      if (typeof draft.typed === "string") setTyped(draft.typed);
      if (
        typeof draft.selected === "string" ||
        typeof draft.selected === "number"
      )
        setSelected(draft.selected);
      if (Array.isArray(draft.placed))
        setPlaced(draft.placed.filter((s: unknown) => typeof s === "string"));
      if (Array.isArray(draft.matched)) setMatched(new Set(draft.matched));
      if (Array.isArray(draft.missed)) setMissed(new Set(draft.missed));
      checked.current = new Set(
        draft.events.map((e: AttemptEvent) => e.exerciseId),
      );
    } else setSessionId(crypto.randomUUID());
    setRestored(true);
  }, [sessionKey, preview, exercises.length]);
  useEffect(() => {
    if (!restored || preview) return;
    try {
      if (phase === "done")
        sessionStorage.removeItem(`til-session:${sessionKey}`);
      else
        sessionStorage.setItem(
          `til-session:${sessionKey}`,
          JSON.stringify({
            id: sessionId,
            idx,
            events: results,
            phase,
            wasCorrect,
            typed,
            selected,
            placed,
            matched: [...matched],
            missed: [...missed],
          }),
        );
    } catch {
      /* quota / disabled storage */
    }
  }, [
    restored,
    preview,
    sessionId,
    idx,
    results,
    phase,
    wasCorrect,
    sessionKey,
    typed,
    selected,
    placed,
    matched,
    missed,
  ]);
  const [showExit, setShowExit] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const startedAt = useRef(Date.now());
  const finalNode = useRef<React.ReactNode>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const ex = exercises[idx];
  const total = exercises.length;
  const progress =
    phase === "done"
      ? 100
      : (idx / total) * 100 + (phase === "feedback" ? 100 / total : 0);

  const shuffledOptions = useMemo(
    () => (ex?.options ? shuffle(ex.options, idx * 7919 + 13) : []),
    [ex, idx],
  );
  const shuffledTokens = useMemo(
    () => (ex?.tokens ? shuffle(ex.tokens, idx * 104729 + 7) : []),
    [ex, idx],
  );
  const matchRight = useMemo(
    () => (ex?.pairs ? shuffle(ex.pairs, idx * 31 + 5) : []),
    [ex, idx],
  );

  // autoplay listen/teach audio once per exercise (best-effort; browsers may require a tap)
  useEffect(() => {
    if (phase !== "answer" || !ex) return;

    if ((ex.type === "listen" || ex.type === "repeat") && ex.kz) {
      const id = setTimeout(() => speak(ex.kz!), 350);
      return () => clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  const meaning = (id: string) =>
    (locale === "kk"
      ? (vocabById[id]?.meaningKk ?? vocabById[id]?.kz)
      : locale === "ru"
        ? vocabById[id]?.ru
        : vocabById[id]?.en) ?? id;
  const kzOf = (id: string) => vocabById[id]?.kz ?? id;

  const canCheck = useCallback(() => {
    if (!ex) return false;
    switch (ex.type) {
      case "teach":
      case "repeat":
        return true;
      case "mc":
      case "listen":
      case "fill":
        return selected !== null;
      case "dialogue":
        return selected !== null;
      case "tiles":
        return placed.length > 0;
      case "type":
        return typed.trim().length > 0;
      case "match":
        return ex.pairs ? matched.size === ex.pairs.length : false;
      default:
        return false;
    }
  }, [ex, selected, placed, typed, matched]);

  const grade = useCallback((): boolean => {
    if (!ex) return false;
    switch (ex.type) {
      case "teach":
      case "repeat":
        return true;
      case "mc":
      case "listen":
      case "fill":
        return selected === ex.answerId;
      case "dialogue":
        return selected === ex.replyAnswer;
      case "tiles":
        return checkTokens(placed, ex.answerTokens ?? []);
      case "type":
        return checkTyped(typed, ex.accepted ?? []);
      case "match":
        return missed.size === 0;
      default:
        return false;
    }
  }, [ex, selected, placed, typed, missed]);

  const advance = useCallback(
    (override?: AttemptEvent[]) => {
      if (advancing.current) return;
      advancing.current = true;
      if (idx + 1 >= total) {
        const secs = Math.round((Date.now() - startedAt.current) / 1000);
        setSeconds(secs);
        const stats = summarize(override ?? results);
        finalNode.current = onFinish({
          xp: 0,
          accuracy: stats.accuracy,
          correct: stats.correct,
          total: stats.graded,
          mistakes: stats.mistakes,
          seconds: secs,
        });
        setPhase("done");
      } else {
        setIdx((i) => i + 1);
        setReveal(false);
        setPhase("answer");
        setWasCorrect(null);
        setSelected(null);
        setPlaced([]);
        setTyped("");
        setMatchSel(null);
        setMatched(new Set());
        setMissed(new Set());
      }
    },
    [idx, total, results, onFinish],
  );

  const commit = useCallback(
    (events: AttemptEvent[]) => {
      const next = events.reduce(appendAttempt, results);
      setResults(next);
      if (!preview) events.forEach(recordEvent);
      return next;
    },
    [results, preview, recordEvent],
  );

  const handleCheck = useCallback(() => {
    if (
      !restored ||
      !ex ||
      !canCheck() ||
      phase !== "answer" ||
      checked.current.has(ex.id)
    )
      return;
    checked.current.add(ex.id);
    const ok = grade();
    const events = assessmentEvents(
      sessionId,
      ex.id,
      ex.type,
      ex.vocab,
      ok,
      missed,
      ex.pairs,
    );
    const next = commit(events);
    if (ex.type === "teach" || ex.type === "repeat") {
      advance(next);
      return;
    }
    setWasCorrect(ok);
    setPhase("feedback");
  }, [
    restored,
    ex,
    canCheck,
    phase,
    grade,
    sessionId,
    missed,
    commit,
    advance,
  ]);

  const skip = () => {
    if (!ex || checked.current.has(ex.id)) return;
    checked.current.add(ex.id);
    const events = assessmentEvents(
      sessionId,
      ex.id,
      ex.type,
      ex.vocab,
      false,
      missed,
      ex.pairs,
    ).map((e) => ({ ...e, outcome: "skipped" as const }));
    advance(commit(events));
  };

  // keyboard: 1-4 select, Enter check/continue, Esc exit dialog
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showExit) {
        if (e.key === "Escape") setShowExit(false);
        return;
      }
      if (phase === "done") return;
      const target = e.target as HTMLElement;
      const typing =
        target.tagName === "INPUT" || target.tagName === "TEXTAREA";
      if (e.key === "Enter") {
        e.preventDefault();
        if (phase === "feedback") advance();
        else handleCheck();
        return;
      }
      if (typing || phase !== "answer" || !ex) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 4) {
        if (
          (ex.type === "mc" || ex.type === "listen" || ex.type === "fill") &&
          shuffledOptions[n - 1]
        )
          setSelected(shuffledOptions[n - 1]);
        if (ex.type === "dialogue" && ex.replyOptions?.[n - 1])
          setSelected(n - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, ex, shuffledOptions, handleCheck, advance, showExit]);

  if (phase === "done") {
    const { mistakes } = summarize(results);
    const allVocab = Array.from(
      new Set(exercises.flatMap((e) => e.vocab)),
    ).filter((id) => vocabById[id]);
    return (
      <div className="min-h-dvh flex flex-col">
        <div className="max-w-2xl w-full mx-auto px-5 pt-14 pb-10 flex-1">
          <p className="eyebrow">TIL / EXPLORE</p>
          <h1 className="kz text-4xl font-bold mt-4">{tr("lessonDone")}</h1>
          <p className="text-xl text-ink2 mt-4">{title}</p>
          <p className="text-ink2 mt-3">
            {locale === "ru"
              ? "Вы познакомились с выражениями и применили их в упражнениях. Ниже — материалы для самостоятельного повторения."
              : locale === "kk"
                ? "Сіз жаңа сөздермен танысып, жаттығулар орындадыңыз. Қайталауға арналған материалдар төменде."
                : "You met useful expressions and used them in exercises. Here are the materials to revisit."}
          </p>
          <div className="w-full text-left mt-8">
            <h2 className="font-extrabold text-sm uppercase tracking-widest text-ink3">
              {tr("wordsLearned")}
            </h2>
            <div className="flex flex-wrap gap-2 mt-3">
              {allVocab.map((id) => (
                <button
                  key={id}
                  onClick={() => speak(kzOf(id))}
                  className="word-tile kz !py-2 flex items-center gap-2"
                >
                  {kzOf(id)}{" "}
                  <span className="text-ink3 text-sm font-semibold">
                    {meaning(id)}
                  </span>
                </button>
              ))}
            </div>
            {mistakes.length > 0 && (
              <>
                <h2 className="font-extrabold text-sm uppercase tracking-widest text-ink3 mt-6">
                  {tr("toRevisit")}
                </h2>
                <div className="flex flex-wrap gap-2 mt-3">
                  {mistakes
                    .filter((id) => vocabById[id])
                    .map((id) => (
                      <span
                        key={id}
                        className="kz rounded-xl border-2 border-[var(--wrong-border)] bg-wrongbg text-wrong font-bold px-3 py-1.5"
                      >
                        {kzOf(id)}
                      </span>
                    ))}
                </div>
              </>
            )}
          </div>
          <div className="w-full mt-10">{finalNode.current}</div>
        </div>
      </div>
    );
  }

  if (!ex) return null;
  const isExposure = ex.type === "teach" || ex.type === "repeat";
  const promptFor = () => {
    switch (ex.type) {
      case "listen":
        return tr("listenChoose");
      case "tiles":
        return locale === "kk"
          ? "Үлгі сөйлемді құрастырыңыз"
          : locale === "ru"
            ? "Составьте предложение"
            : "Build the sentence";
      case "type":
        return tr("typeKz");
      case "fill":
        return tr("fillBlank");
      case "match":
        return tr("matchPairs");
      case "dialogue":
        return tr("chooseReply");
      case "repeat":
        return tr("listenRepeat");
      case "mc":
        return ex.kz ? tr("whatMeans") : tr("howSay");
      default:
        return "";
    }
  };
  const correctAnswerText = () => {
    if (ex.type === "mc" || ex.type === "fill")
      return ex.answerId
        ? `${kzOf(ex.answerId)} — ${meaning(ex.answerId)}`
        : "";
    if (ex.type === "listen") return ex.kz ?? "";
    if (ex.type === "tiles") return (ex.answerTokens ?? []).join(" ");
    if (ex.type === "type") return ex.accepted?.[0] ?? "";
    if (ex.type === "dialogue")
      return ex.replyOptions?.[ex.replyAnswer ?? 0]?.kz ?? "";
    return "";
  };

  const optionState = (id: string) => {
    if (phase !== "feedback") return selected === id ? "selected" : "";
    if (id === ex.answerId) return "is-correct";
    if (id === selected) return "is-wrong";
    return "";
  };

  return (
    <div className="min-h-dvh flex flex-col bg-paper">
      {/* top bar */}
      <header className="max-w-3xl w-full mx-auto px-4 sm:px-6 pt-5 flex items-center gap-3">
        <button
          onClick={() => setShowExit(true)}
          aria-label={editorialText(interfaceLocale, "interface.7")}
          className="text-ink3 hover:text-ink p-1 shrink-0"
        >
          <X className="w-7 h-7" strokeWidth={2.6} />
        </button>
        <div className="flex-1">
          <div
            className="progress-chunky"
            role="progressbar"
            aria-label={title}
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div style={{ width: `${Math.max(4, progress)}%` }} />
          </div>
        </div>
        <span className="text-sm text-ink2">
          {idx + 1}/{total}
        </span>
      </header>

      <div className="max-w-3xl w-full mx-auto px-4 mt-4 flex flex-wrap items-center gap-3 text-sm">
        <label>
          {locale === "ru"
            ? "Перевод-подсказка"
            : locale === "kk"
              ? "Аударма"
              : "Translation hints"}
          <select
            aria-label={editorialText(interfaceLocale, "interface.8")}
            value={state.translationMode}
            onChange={(e) =>
              patch({
                translationMode: e.target.value as typeof state.translationMode,
              })
            }
            className="ml-2 bg-surface border border-line p-2 rounded-lg"
          >
            <option value="always">
              {locale === "ru"
                ? "Показывать"
                : locale === "kk"
                  ? "Көрсету"
                  : "Always"}
            </option>
            <option value="hidden">
              {locale === "ru"
                ? "Скрывать"
                : locale === "kk"
                  ? "Жасыру"
                  : "Hidden"}
            </option>
            <option value="request">
              {locale === "ru"
                ? "По запросу"
                : locale === "kk"
                  ? "Сұрау бойынша"
                  : "On request"}
            </option>
          </select>
        </label>
        {state.translationMode === "request" && (
          <button
            className="underline p-2"
            onClick={() => setReveal((v) => !v)}
          >
            {locale === "ru"
              ? "Показать / скрыть"
              : locale === "kk"
                ? "Көрсету / жасыру"
                : "Show / hide"}
          </button>
        )}
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={state.showTranslit}
            onChange={(e) => patch({ showTranslit: e.target.checked })}
          />
          {tr("showTr")}
        </label>
      </div>
      {/* body */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-5 sm:px-6 pt-8 pb-56">
        <AnimatePresence mode="wait">
          <motion.div
            key={idx}
            initial={state.reduceMotion ? false : { opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ duration: 0.22 }}
          >
            {ex.isNew && (
              <span className="inline-flex items-center gap-1.5 text-plum font-black text-xs tracking-widest uppercase">
                <span className="w-5 h-5 rounded-full bg-plum text-white grid place-items-center text-[11px]">
                  ✦
                </span>{" "}
                {tr("newWord")}
              </span>
            )}
            {!isExposure && (
              <h1 className="text-2xl sm:text-[28px] font-extrabold mt-2 leading-tight">
                {promptFor()}
              </h1>
            )}

            {/* Original reading/theory exposures share the same ungraded session engine. */}
            {ex.type === "teach" && !ex.vocab.length && (
              <article
                className="mt-6 max-w-prose mx-auto space-y-4"
                aria-label={
                  locale === "kk"
                    ? "Оқылым және түсіндіру"
                    : locale === "ru"
                      ? "Чтение и объяснение"
                      : "Reading and explanation"
                }
              >
                <p className="kz text-lg leading-loose whitespace-pre-line">
                  {ex.kz}
                </p>
                {translated && locale !== "kk" && (
                  <p className="text-ink2 leading-relaxed">
                    {locale === "ru" ? ex.ru : ex.en}
                  </p>
                )}
                <p className="content-note">
                  {locale === "kk"
                    ? ex.explainKk
                    : locale === "ru"
                      ? ex.explainRu
                      : ex.explainEn}
                </p>
              </article>
            )}
            {/* TEACH */}
            {ex.type === "teach" && ex.vocab[0] && vocabById[ex.vocab[0]] && (
              <div className="mt-6 card p-8 sm:p-10 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-2 bg-saffron" />
                <KzWord vocab={vocabById[ex.vocab[0]]} size="xl" />
                <p className="text-center text-2xl font-bold text-Forest mt-4">
                  {translated && meaning(ex.vocab[0])}
                </p>
                <p className="text-center text-ink2 mt-4 leading-relaxed max-w-md mx-auto">
                  {locale === "kk"
                    ? (ex.explainKk ?? ex.explainEn)
                    : locale === "ru"
                      ? ex.explainRu
                      : ex.explainEn}
                </p>
                <div className="mt-6 bg-surface2 border-2 border-line rounded-2xl p-4 flex items-start gap-3">
                  <div>
                    <p className="kz font-bold text-lg">
                      {vocabById[ex.vocab[0]].exKz}
                    </p>
                    {translated && (
                      <p className="text-ink3 font-medium">
                        {locale === "kk"
                          ? vocabById[ex.vocab[0]].exKz
                          : locale === "ru"
                            ? vocabById[ex.vocab[0]].exRu
                            : vocabById[ex.vocab[0]].exEn}
                      </p>
                    )}
                  </div>
                  <AudioButton
                    text={vocabById[ex.vocab[0]].exKz}
                    size="sm"
                    variant="plain"
                  />
                </div>
                <button
                  onClick={() => toggleSaved(ex.vocab[0])}
                  className="mx-auto mt-5 flex items-center gap-2 text-sm font-bold text-ink3 hover:text-Forest"
                >
                  <Bookmark
                    className="w-4 h-4"
                    fill={state.notebook[ex.vocab[0]] ? "currentColor" : "none"}
                  />
                  {state.notebook[ex.vocab[0]]
                    ? editorialText(locale, "locale-pair.9")
                    : editorialText(locale, "locale-pair.10")}
                </button>
              </div>
            )}

            {/* REPEAT */}
            {ex.type === "repeat" && (
              <div className="mt-4 flex flex-col items-center">
                <div className="card px-8 py-6 mt-4 text-center">
                  <p className="kz text-3xl sm:text-4xl font-black">{ex.kz}</p>
                  {state.showTranslit &&
                    ex.vocab[0] &&
                    vocabById[ex.vocab[0]] && (
                      <p className="text-ink3 font-semibold mt-1">
                        [{vocabById[ex.vocab[0]].tr}]
                      </p>
                    )}
                </div>
                <div className="mt-6">
                  <AudioButton text={ex.kz ?? ""} size="lg" variant="Forest" />
                </div>
                <p className="text-ink2 mt-5 text-center max-w-sm">
                  {locale === "kk"
                    ? (ex.explainKk ?? ex.explainEn)
                    : locale === "ru"
                      ? ex.explainRu
                      : ex.explainEn}
                </p>
                <p className="text-xs text-ink3 mt-2">{tr("audioNote")}</p>
              </div>
            )}

            {/* MC / FILL prompt */}
            {ex.type === "mc" && ex.kz && (
              <div className="flex items-center gap-4 mt-6">
                <AudioButton text={ex.kz} />
                <div>
                  <span className="kz text-3xl sm:text-4xl font-black border-b-[3px] border-dotted border-jade pb-1">
                    {ex.kz}
                  </span>
                  {state.showTranslit &&
                    ex.vocab[0] &&
                    vocabById[ex.vocab[0]] && (
                      <p className="text-ink3 font-semibold mt-2">
                        [{vocabById[ex.vocab[0]].tr}]
                      </p>
                    )}
                </div>
              </div>
            )}
            {ex.type === "mc" && !ex.kz && (ex.en || ex.ru) && (
              <p className="text-3xl font-black mt-6">
                “
                {locale === "kk"
                  ? (ex.kk ?? ex.en)
                  : locale === "ru"
                    ? ex.ru
                    : ex.en}
                ”
              </p>
            )}

            {/* LISTEN */}
            {ex.type === "listen" && (
              <div className="flex flex-col items-center mt-6">
                <AudioButton text={ex.kz ?? ""} size="lg" />
                <button
                  onClick={() => speak(ex.kz ?? "", { rate: 0.65 })}
                  className="mt-3 text-sm font-bold text-ink3 hover:text-Forest underline underline-offset-4"
                >
                  {editorialText(locale, "locale-pair.11")}
                </button>
              </div>
            )}

            {/* FILL sentence */}
            {ex.type === "fill" && ex.sentenceParts && (
              <div className="card p-6 mt-6 flex items-start gap-4">
                <p className="kz text-2xl font-bold leading-relaxed">
                  {ex.sentenceParts[0]}
                  <span
                    className={`inline-block min-w-24 text-center border-b-4 mx-1 px-2 rounded-t-lg ${selected ? "border-sky bg-skysoft" : "border-linestrong"}`}
                  >
                    {selected ? kzOf(String(selected)) : "····"}
                  </span>
                  {ex.sentenceParts[1]}
                </p>
              </div>
            )}

            {/* Options grid: mc / listen / fill */}
            {(ex.type === "mc" ||
              ex.type === "listen" ||
              ex.type === "fill") && (
              <div
                className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8"
                role="radiogroup"
                aria-label={promptFor()}
              >
                {shuffledOptions.map((id, i) => {
                  const showKz =
                    ex.type === "listen" || ex.type === "fill" || !ex.kz;
                  return (
                    <button
                      key={id}
                      role="radio"
                      aria-checked={selected === id}
                      disabled={phase === "feedback"}
                      onClick={() => setSelected(id)}
                      className={`answer-card p-4 sm:p-5 text-left flex items-center gap-3 min-h-[68px] ${optionState(id)}`}
                    >
                      <span className="hidden sm:grid w-7 h-7 rounded-lg border-2 border-current opacity-40 place-items-center text-xs font-black shrink-0">
                        {i + 1}
                      </span>
                      <span
                        className={`${showKz ? "kz font-extrabold text-xl" : "font-bold text-lg"}`}
                      >
                        {showKz ? kzOf(id) : meaning(id)}
                      </span>
                      {showKz && (
                        <span
                          className="ml-auto"
                          onClick={(e) => {
                            e.stopPropagation();
                            speak(kzOf(id));
                          }}
                        >
                          <Volume2 className="w-5 h-5 opacity-50" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* TILES */}
            {ex.type === "tiles" && (
              <div className="mt-6">
                <div className="flex items-start gap-4">
                  <div className="card px-5 py-4 relative">
                    <p className="text-xl font-bold">
                      {locale === "kk"
                        ? (ex.kk ?? ex.en)
                        : locale === "ru"
                          ? ex.ru
                          : ex.en}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-ink3 font-semibold mt-6">
                  {tr("tapTiles")}
                </p>
                <div
                  className={`min-h-[64px] border-b-[3px] mt-2 pb-3 flex flex-wrap gap-2 items-center ${phase === "feedback" ? (wasCorrect ? "border-[var(--correct-border)]" : "border-[var(--wrong-border)]") : "border-line"}`}
                  aria-live="polite"
                >
                  {placed.length === 0 && (
                    <span className="text-ink3/60 font-semibold">— — —</span>
                  )}
                  {placed.map((tok, i) => (
                    <button
                      key={`${tok}-${i}`}
                      disabled={phase === "feedback"}
                      onClick={() =>
                        setPlaced(placed.filter((_, j) => j !== i))
                      }
                      className="word-tile placed kz text-lg pop-in"
                    >
                      {tok}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 mt-6 justify-center">
                  {shuffledTokens.map((tok, tokenIndex) => {
                    const usedCount = placed.filter((p) => p === tok).length;
                    const totalTok = shuffledTokens.filter(
                      (p) => p === tok,
                    ).length;
                    const used =
                      usedCount >= totalTok &&
                      placed.includes(tok) &&
                      shuffledTokens.indexOf(tok) ===
                        shuffledTokens.lastIndexOf(tok)
                        ? placed.includes(tok)
                        : false;
                    const isUsed = usedCount > 0 && totalTok === 1;
                    return (
                      <button
                        key={`${tok}-${tokenIndex}`}
                        disabled={
                          phase === "feedback" ||
                          placed.filter((p) => p === tok).length >=
                            shuffledTokens.filter((p) => p === tok).length
                        }
                        onClick={() => setPlaced([...placed, tok])}
                        className={`word-tile kz text-lg ${isUsed || used ? "used" : ""}`}
                      >
                        {tok}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TYPE */}
            {ex.type === "type" && (
              <div className="mt-6">
                <p className="text-3xl font-black">
                  “
                  {locale === "kk"
                    ? (ex.kk ?? ex.en)
                    : locale === "ru"
                      ? ex.ru
                      : ex.en}
                  ”
                </p>
                <input
                  ref={inputRef}
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  disabled={phase === "feedback"}
                  placeholder={editorialText(locale, "locale-pair.12")}
                  lang="kk"
                  autoFocus
                  className={`kz w-full mt-6 text-2xl font-bold bg-surface border-[3px] rounded-2xl px-5 py-4 outline-none focus:border-[var(--sky)] ${phase === "feedback" ? (wasCorrect ? "border-[var(--correct-border)] bg-correctbg" : "border-[var(--wrong-border)] bg-wrongbg") : "border-line"}`}
                  aria-label={editorialText(interfaceLocale, "interface.9")}
                />
                <div
                  className="flex flex-wrap gap-1.5 mt-3"
                  aria-label={editorialText(interfaceLocale, "interface.10")}
                >
                  {KZ_KEYS.map((k) => (
                    <button
                      key={k}
                      type="button"
                      disabled={phase === "feedback"}
                      onClick={() => {
                        setTyped(typed + k.toLowerCase());
                        inputRef.current?.focus();
                      }}
                      className="word-tile kz !px-3 !py-1.5 text-lg"
                    >
                      {k.toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* MATCH */}
            {ex.type === "match" && ex.pairs && (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-8">
                <div className="flex flex-col gap-3">
                  {ex.pairs.map((id) => (
                    <button
                      key={`l-${id}`}
                      disabled={matched.has(id)}
                      onClick={() => {
                        setMatchSel(id);
                        speak(kzOf(id));
                      }}
                      className={`answer-card kz p-4 font-extrabold text-lg flex items-center gap-2 ${matched.has(id) ? "is-correct opacity-70" : matchSel === id ? "selected" : ""} ${shakeId === id ? "shake-x" : ""}`}
                    >
                      <Volume2 className="w-4 h-4 opacity-50 shrink-0" />
                      {kzOf(id)}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-3">
                  {matchRight.map((id) => (
                    <button
                      key={`r-${id}`}
                      disabled={matched.has(id)}
                      onClick={() => {
                        if (!matchSel) return;
                        if (matchSel === id) {
                          setMatched(new Set(matched).add(id));
                          setMatchSel(null);
                        } else {
                          setMissed(new Set(missed).add(matchSel));
                          setShakeId(matchSel);
                          setTimeout(() => setShakeId(null), 450);
                          setMatchSel(null);
                        }
                      }}
                      className={`answer-card p-4 font-bold ${matched.has(id) ? "is-correct opacity-70" : ""}`}
                    >
                      {meaning(id)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* DIALOGUE */}
            {ex.type === "dialogue" && (
              <div className="mt-6">
                <div className="flex items-end gap-3">
                  <div className="shrink-0">
                    <div className="w-14 h-14 rounded-2xl bg-plumsoft border-2 border-line grid place-items-center font-black text-plum text-xl">
                      {(ex.speaker ?? "?")[0]}
                    </div>
                    <p className="text-xs font-bold text-ink3 text-center mt-1">
                      {ex.speaker}
                    </p>
                  </div>
                  <div className="card px-5 py-4 rounded-bl-md max-w-md">
                    <div className="flex items-start gap-3">
                      <AudioButton text={ex.lineKz ?? ""} size="sm" />
                      <div>
                        <p className="kz text-xl font-extrabold leading-snug">
                          {ex.lineKz}
                        </p>
                        {translated && (
                          <p className="text-ink3 font-medium mt-1">
                            {locale === "kk"
                              ? ex.lineKz
                              : locale === "ru"
                                ? ex.lineRu
                                : ex.lineEn}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-3 mt-8">
                  {ex.replyOptions?.map((opt, i) => {
                    const st =
                      phase === "feedback"
                        ? i === ex.replyAnswer
                          ? "is-correct"
                          : i === selected
                            ? "is-wrong"
                            : ""
                        : selected === i
                          ? "selected"
                          : "";
                    return (
                      <button
                        key={i}
                        disabled={phase === "feedback"}
                        onClick={() => setSelected(i)}
                        className={`answer-card p-4 text-left flex items-center gap-3 ${st}`}
                      >
                        <span className="hidden sm:grid w-7 h-7 rounded-lg border-2 border-current opacity-40 place-items-center text-xs font-black shrink-0">
                          {i + 1}
                        </span>
                        <span>
                          <span className="kz block font-extrabold text-lg">
                            {opt.kz}
                          </span>
                          {translated && (
                            <span className="block text-sm opacity-70 font-semibold">
                              {locale === "kk"
                                ? opt.kz
                                : locale === "ru"
                                  ? opt.ru
                                  : opt.en}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* bottom action / feedback banner */}
      <div
        className={`fixed bottom-0 inset-x-0 z-30 border-t-2 ${phase === "feedback" ? (wasCorrect ? "bg-correctbg border-[var(--correct-border)]" : "bg-wrongbg border-[var(--wrong-border)]") : "bg-paper/95 backdrop-blur border-line"}`}
      >
        <div className="max-w-3xl mx-auto px-5 py-4 sm:py-5 flex items-center gap-4">
          {phase === "feedback" ? (
            <>
              <span
                className={`hidden sm:grid w-14 h-14 rounded-full bg-surface place-items-center shrink-0 ${wasCorrect ? "text-correct" : "text-wrong"}`}
              >
                {wasCorrect ? (
                  <CheckCircle2 className="w-9 h-9" />
                ) : (
                  <XCircle className="w-9 h-9" />
                )}
              </span>
              <div className="flex-1 min-w-0">
                <p
                  className={`font-black text-xl ${wasCorrect ? "text-correct" : "text-wrong"}`}
                >
                  {wasCorrect ? tr("correctTitle") : tr("almostTitle")}
                </p>
                {!wasCorrect && (
                  <p className="kz font-extrabold mt-0.5">
                    {correctAnswerText()}
                  </p>
                )}
                <p className="text-sm font-medium opacity-90 leading-snug mt-0.5">
                  {locale === "kk"
                    ? (ex.explainKk ?? ex.explainEn)
                    : locale === "ru"
                      ? ex.explainRu
                      : ex.explainEn}
                </p>
              </div>
              <button
                onClick={() => advance()}
                autoFocus
                className={`btn-3d px-7 sm:px-10 py-3.5 text-base shrink-0 ${wasCorrect ? "btn-Forest" : "btn-clay"}`}
              >
                {tr("continueX")}
              </button>
            </>
          ) : (
            <>
              <span className="hidden sm:block text-sm font-bold text-ink3 flex-1">
                {title} · {idx + 1} / {total}
              </span>
              <button className="p-2 underline text-ink2" onClick={skip}>
                {locale === "ru"
                  ? "Пропустить"
                  : locale === "kk"
                    ? "Өткізу"
                    : "Skip"}
              </button>
              <button
                onClick={handleCheck}
                disabled={!canCheck()}
                className="btn-3d btn-Forest px-10 py-3.5 text-base"
              >
                {isExposure
                  ? ex.type === "repeat"
                    ? tr("iSaidIt")
                    : tr("gotIt")
                  : tr("check")}
              </button>
            </>
          )}
        </div>
        <div className="h-[env(safe-area-inset-bottom)]" />
      </div>

      {/* exit dialog */}
      {showExit && (
        <Dialog
          label={tr("exitLesson")}
          onClose={() => setShowExit(false)}
          className="modal-backdrop"
        >
          <div className="card max-w-sm w-full p-6 text-center pop-in">
            <h2 className="text-2xl font-black mt-2">{tr("exitLesson")}</h2>
            <p className="text-ink2 mt-2">{tr("exitLessonSub")}</p>
            <button
              onClick={() => setShowExit(false)}
              className="btn-3d btn-Forest w-full py-3.5 mt-6"
            >
              {tr("stay")}
            </button>
            <button
              onClick={onExit}
              className="btn-3d btn-ghost3d w-full py-3 mt-3"
            >
              {tr("leave")}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
