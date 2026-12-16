"use client";
import { useStore } from "@/lib/store";
import { editorialText } from "@/lib/editorial-i18n";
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
  const {
    state: { locale },
  } = useStore();
  const [history, setHistory] = useState<ReviewEvent[]>([]),
    [ready, setReady] = useState(false),
    [error, setError] = useState(""),
    [note, setNote] = useState("");
  const t = (kk: string, ru: string, en: string) =>
    locale === "kk" ? kk : locale === "ru" ? ru : en;
  const actionLabels = {
    submit: t("Жіберілді", "Отправлено", "Submitted"),
    "request-changes": t(
      "Түзету сұралды",
      "Запрошены изменения",
      "Changes requested",
    ),
    "local-review": t(
      "Жергілікті тексерілді",
      "Локально проверено",
      "Locally reviewed",
    ),
  };
  const statusLabels = {
    "not-submitted": t("Жіберілмеген", "Не отправлено", "Not submitted"),
    "changed-since-review": t(
      "Тексеруден кейін өзгертілген",
      "Изменено после проверки",
      "Changed since review",
    ),
    "locally-reviewed-not-published": t(
      "Жергілікті тексерілген, жарияланбаған",
      "Локально проверено, не опубликовано",
      "Locally reviewed, not published",
    ),
    "awaiting-review": t(
      "Тексеруді күтуде",
      "Ожидает проверки",
      "Awaiting review",
    ),
    "changes-requested": actionLabels["request-changes"],
  };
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
      setError(editorialText(locale, "closure.23"));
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
      setError(
        !note.trim()
          ? t("Пікір қажет.", "Нужен комментарий.", "A comment is required.")
          : action !== "submit" &&
              !["awaiting-review", "changes-requested"].includes(
                reviewState(draft, history),
              )
            ? t(
                "Алдымен осы нұсқаны тексеруге жіберіңіз.",
                "Сначала отправьте текущую версию на проверку.",
                "Submit the current version first.",
              )
            : t(
                "Сақтау мүмкін болмады. Деректер мен браузер жадын тексеріңіз.",
                "Не удалось сохранить. Проверьте данные и хранилище браузера.",
                "Could not save. Check data and browser storage.",
              ),
      );
    }
  };
  return (
    <details
      className="card p-5 mt-4"
      aria-label={editorialText(locale, "closure.24")}
    >
      <summary>{editorialText(locale, "closure.25")}</summary>
      <p className="notice mt-3">{editorialText(locale, "closure.26")}</p>
      <p role="status">{statusLabels[reviewState(draft, history)]}</p>
      <label className="field mt-3">
        {editorialText(locale, "closure.27")}
        <textarea
          maxLength={5000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <div className="flex flex-wrap gap-3">
        {(
          [
            ["submit", editorialText(locale, "closure.28")],
            ["request-changes", editorialText(locale, "closure.29")],
            ["local-review", editorialText(locale, "closure.30")],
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
        {editorialText(locale, "closure.31")}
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
        {editorialText(locale, "closure.32")}
      </button>
      <ol>
        {history.map((e) => (
          <li key={e.id} className="mt-3">
            <strong>
              v{e.snapshot.revision} · {actionLabels[e.action]} · {e.at}
            </strong>
            <p>{e.note}</p>
            <details>
              <summary>{editorialText(locale, "closure.33")}</summary>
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
