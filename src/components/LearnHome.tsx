"use client";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { CHAPTERS, LESSONS } from "@/data/curriculum";
import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
export default function LearnHome({
  onStartLesson,
  onReview,
}: {
  onStartLesson: (id: string) => void;
  onReview: () => void;
}) {
  const { state, nextLessonId, dueVocabIds } = useStore();
  const ru = state.locale === "ru";
  const tr = (key: Parameters<typeof t>[1]) => t(state.locale, key);
  const next = LESSONS.find((l) => l.id === nextLessonId);
  return (
    <div className="workspace">
      <p className="eyebrow">
        TIL Explore / {ru ? "Ваш маршрут" : "Your field guide"}
      </p>
      <h1 className="editorial-title mt-3">
        {ru
          ? "Язык для жизни."
          : state.locale === "kk"
            ? "Өмірге қажет тіл."
            : "A language for living."}
      </h1>
      <p className="text-ink2 mt-4 max-w-xl">
        {ru
          ? "От первого приветствия — к самостоятельному разговору. Выбирайте тему и учитесь в своём темпе."
          : "From your first greeting to an independent conversation. Choose a topic and learn at your own pace."}
      </p>
      {next && (
        <section className="next-module mt-8">
          <div>
            <p className="eyebrow">{tr("continueLearning")}</p>
            <h2 className="text-2xl font-semibold mt-3">
              {ru ? next.titleRu : next.titleEn}
            </h2>
            <p className="mt-2 text-ink2">
              {ru ? next.objectiveRu : next.objectiveEn}
            </p>
            <p className="text-sm mt-4 text-ink2">
              {next.minutes} {tr("min")} · {next.exercises.length}{" "}
              {ru ? "шагов" : "steps"}
            </p>
          </div>
          <button
            onClick={() => onStartLesson(next.id)}
            className="btn-3d btn-Forest px-6 py-3 self-start shrink-0"
          >
            {tr("continueBtn")} <ArrowRight className="inline w-4 h-4 ml-2" />
          </button>
        </section>
      )}
      {!!dueVocabIds.length && (
        <button
          onClick={onReview}
          className="flex gap-3 items-center py-5 text-Forest underline underline-offset-4"
        >
          <RotateCcw className="w-4 h-4" />
          {dueVocabIds.length} {tr("wordsReady")}
        </button>
      )}
      <div className="mt-12 flex justify-between border-b border-line pb-4">
        <h2 className="text-xl font-semibold">
          {ru ? "Учебные модули" : "Learning modules"}
        </h2>
        <span className="text-sm text-ink2">
          {Object.keys(state.completedLessons).length} / {LESSONS.length}
        </span>
      </div>
      {CHAPTERS.map((ch) => (
        <section className="module-row" key={ch.id}>
          <div>
            <p className="eyebrow">
              {String(ch.id).padStart(2, "0")} /{" "}
              {ch.status === "soon" ? tr("upcoming") : tr("chapter")}
            </p>
            <h2 className="text-2xl mt-2 font-semibold">
              {ru ? ch.titleRu : ch.titleEn}
            </h2>
            <p className="text-ink2 mt-3 text-sm leading-relaxed">
              {ru ? ch.objectiveRu : ch.objectiveEn}
            </p>
          </div>
          <div className="min-w-0">
            {LESSONS.filter((l) => l.chapterId === ch.id).map((l) => (
              <button
                key={l.id}
                onClick={() => onStartLesson(l.id)}
                className="lesson-row"
              >
                <span className="min-w-0">
                  <span className="block font-semibold">
                    {ru ? l.titleRu : l.titleEn}
                  </span>
                  <span className="block text-sm text-ink2 mt-1">
                    {ru ? l.objectiveRu : l.objectiveEn}
                  </span>
                </span>
                {state.completedLessons[l.id] ? (
                  <Check
                    className="w-5 h-5 shrink-0 text-Forest"
                    aria-label="Completed"
                  />
                ) : (
                  <ArrowRight className="w-5 h-5 shrink-0" />
                )}
              </button>
            ))}
          </div>
        </section>
      ))}
      <p className="content-note">
        {ru
          ? "Материалы Explore — редакционный черновик. Требуется проверка преподавателем казахского языка."
          : "Explore content is an editorial draft pending review by a qualified Kazakh teacher."}
      </p>
    </div>
  );
}
