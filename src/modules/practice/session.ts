import { LESSONS, vocabById, type Exercise } from "@/data/curriculum";
import type { AppState } from "@/lib/store";
import { shuffle, speechAvailable } from "@/lib/core";
export interface PracticeSession {
  id: string;
  createdAt: number;
  reason: "errors" | "due" | "voluntary";
  sourceIds: string[];
  exercises: Exercise[];
}
/** Snapshot once at start; store mutations never rebuild an active session. Distractors come only from encountered material. */
export function createPracticeSession(
  state: AppState,
  now = Date.now(),
  id = crypto.randomUUID(),
): PracticeSession | null {
  const learned = [
    ...new Set([
      ...Object.keys(state.vocab),
      ...LESSONS.filter((l) => state.completedLessons[l.id]).flatMap(
        (l) => l.newVocab,
      ),
    ]),
  ].filter((key) => vocabById[key]);
  const errors = [
    ...new Set(
      state.events
        .filter((e) => e.outcome === "incorrect")
        .sort((a, b) => b.at - a.at)
        .flatMap((e) => e.vocab),
    ),
  ].filter(
    (key) => learned.includes(key) && (state.vocab[key]?.box ?? 0) === 0,
  );
  const due = learned.filter(
    (key) => state.vocab[key] && state.vocab[key].due <= now,
  );
  const reason = errors.length ? "errors" : due.length ? "due" : "voluntary";
  const selected = [...new Set([...errors, ...due, ...learned])].slice(0, 8);
  if (!selected.length) return null;
  const audio = speechAvailable();
  const exercises: Exercise[] = selected.map((key, i) => {
    const v = vocabById[key];
    const options = shuffle(
      [
        key,
        ...shuffle(
          learned.filter((k) => k !== key),
          i + 7,
        ).slice(0, 3),
      ],
      i + 11,
    );
    const base = {
      id: `${id}/${key}`,
      vocab: [key],
      explainEn: `${v.kz} — ${v.en}. ${v.exKz}`,
      explainRu: `${v.kz} — ${v.ru}. ${v.exKz}`,
    };
    if (options.length < 2 || i % 3 === 2)
      return { ...base, type: "type", en: v.en, ru: v.ru, accepted: [v.kz] };
    return {
      ...base,
      type: audio && i % 3 === 1 ? "listen" : "mc",
      kz: v.kz,
      options,
      answerId: key,
    };
  });
  return { id, createdAt: now, reason, sourceIds: selected, exercises };
}
