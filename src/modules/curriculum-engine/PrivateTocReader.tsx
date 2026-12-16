"use client";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { learningStrings, learningText } from "@/lib/learning-i18n";
export default function PrivateTocReader({
  onText,
}: {
  onText: (text: string) => void;
}) {
  const { state } = useStore();
  const controller = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      controller.current?.abort();
    },
    [],
  );
  const t = (key: Parameters<typeof learningText>[1]) =>
    learningText(state.locale, key);
  const [file, setFile] = useState<File | null>(null),
    [allowed, setAllowed] = useState(false),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState(""),
    [start, setStart] = useState(1),
    [pages, setPages] = useState(2);
  return (
    <details className="mt-4">
      <summary>{t("ocrTitle")}</summary>
      <p>{t("ocrPrivacy")}</p>
      <label className="field mt-3">
        {t("ocrFile")}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          capture="environment"
          disabled={busy}
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setStatus("");
          }}
        />
      </label>
      <div className="flex flex-wrap gap-3">
        <label className="field">
          {t("ocrFirst")}
          <input
            type="number"
            min={1}
            max={9999}
            value={start}
            disabled={busy}
            onChange={(e) => setStart(Number(e.target.value))}
          />
        </label>
        <label className="field">
          {t("ocrPages")}
          <input
            type="number"
            min={1}
            max={3}
            value={pages}
            disabled={busy}
            onChange={(e) => setPages(Number(e.target.value))}
          />
        </label>
      </div>
      <label className="flex gap-3 py-3">
        <input
          type="checkbox"
          checked={allowed}
          disabled={busy}
          onChange={(e) => setAllowed(e.target.checked)}
        />
        {t("ocrRights")}
      </label>
      <button
        type="button"
        className="btn-3d px-4 py-3"
        disabled={!file || !allowed || busy}
        onClick={async () => {
          if (!file) return;
          const operation = new AbortController();
          controller.current = operation;
          setBusy(true);
          setStatus(t("ocrLoading"));
          try {
            const { recognizePrivateToc } = await import("./private-ocr");
            if (operation.signal.aborted) return;
            const text = await recognizePrivateToc(file, {
              signal: operation.signal,
              locale: state.locale,
              startPage: start,
              pages,
              onProgress: setStatus,
            });
            if (operation.signal.aborted) return;
            onText(text);
            setStatus(t("ocrReady"));
          } catch (e) {
            setStatus(
              operation.signal.aborted
                ? t("ocrCancelled")
                : e instanceof Error &&
                    Object.values(learningStrings).some((values) =>
                      (values as readonly string[]).includes(e.message),
                    )
                  ? e.message
                  : t("ocrError"),
            );
          } finally {
            if (controller.current === operation) {
              setBusy(false);
              controller.current = null;
              if (operation.signal.aborted) setStatus(t("ocrCancelled"));
            }
          }
        }}
      >
        {t(busy ? "ocrBusy" : "ocrRun")}
      </button>
      {busy && (
        <button
          type="button"
          className="underline px-4 py-3"
          onClick={() => controller.current?.abort()}
        >
          {t("ocrCancel")}
        </button>
      )}
      <p role="status">{status}</p>
    </details>
  );
}
