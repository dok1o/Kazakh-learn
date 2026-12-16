"use client";
import { useEffect, useState } from "react";
import type { LessonDraft } from "./model";
import {
  addReviewEvent,
  reviewHistorySchema,
  reviewMarkdown,
  reviewState,
  type ReviewEvent,
} from "./review-workflow";
function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
export default function ReviewPanel({ draft }: { draft: LessonDraft }) {
  const [history, setHistory] = useState<ReviewEvent[]>([]),
    [ready, setReady] = useState(false),
    [error, setError] = useState(""),
    [note, setNote] = useState("");
  const key = `til-review-v1:${draft.id}`;
  useEffect(() => {
    setReady(false);
    setHistory([]);
    setError("");
    setNote("");
    try {
      setHistory(
        reviewHistorySchema.parse(
          JSON.parse(localStorage.getItem(key) ?? "[]"),
        ),
      );
    } catch {
      setError("Тексеру тарихы танылмады / История проверки не распознана");
      return;
    }
    setReady(true);
  }, [key]);
  const act = (action: ReviewEvent["action"]) => {
    try {
      const next = addReviewEvent(draft, history, action, note);
      localStorage.setItem(key, JSON.stringify(next));
      setHistory(next);
      setNote("");
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Storage error");
    }
  };
  return (
    <details className="card p-5 mt-4" aria-label="Материалды тексеру">
      <summary>
        Әдістемелік тексеру / Методическая проверка / Editorial review
      </summary>
      <p className="notice mt-3">
        Жергілікті жұмыс үдерісі: редактор мәтінді жоғарыда түзетеді. Бұл белгі
        мұғалімнің расталған қолтаңбасы емес және материалды жарияламайды. /
        Локальная проверка не подтверждает личность преподавателя и не публикует
        материал. Облачное одобрение требует настроенной БД и подтверждённой
        роли.
      </p>
      <p role="status">{reviewState(draft, history)}</p>
      <label className="field mt-3">
        Пікір / Замечания / Comments
        <textarea
          maxLength={5000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <div className="flex flex-wrap gap-3">
        {(
          [
            ["submit", "Тексеруге жіберу / Передать на проверку"],
            ["request-changes", "Түзету қажет / Запросить доработку"],
            [
              "local-review",
              "Жергілікті тексеру / Подтвердить локальную проверку",
            ],
          ] as const
        ).map(([action, label]) => (
          <button
            type="button"
            className="underline p-3"
            disabled={!ready}
            key={action}
            onClick={() => act(action)}
          >
            {label}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="underline p-3"
        onClick={() =>
          download(
            `til-review-${draft.id}.md`,
            reviewMarkdown(draft, history),
            "text/markdown;charset=utf-8",
          )
        }
      >
        Мұғалімге экспорт / Экспорт для преподавателя (Markdown)
      </button>
      <button
        type="button"
        className="underline p-3"
        onClick={() =>
          download(
            `til-review-${draft.id}.json`,
            JSON.stringify({ draft, history, publication: false }, null, 2),
            "application/json",
          )
        }
      >
        Тарихты экспорттау / Экспорт истории (JSON)
      </button>
      <ol>
        {history.map((e) => (
          <li key={e.id} className="mt-3">
            <strong>
              v{e.snapshot.revision} · {e.action} · {e.at}
            </strong>
            <p>{e.note}</p>
            <details>
              <summary>Нұсқа / Снимок версии</summary>
              <pre className="whitespace-pre-wrap break-words">
                {JSON.stringify(e.snapshot, null, 2)}
              </pre>
            </details>
          </li>
        ))}
      </ol>
      {error && <p role="alert">{error}</p>}
    </details>
  );
}
