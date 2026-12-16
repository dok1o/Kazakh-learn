"use client";
import { useEffect, useRef, useState } from "react";
import { speak, speechAvailable } from "@/lib/core";
import { useStore } from "@/lib/store";
import { learningText } from "@/lib/learning-i18n";
import { audioTextKey, localAudio } from "./local-audio-cache";
export default function SchoolAudio({
  text,
  vocabulary,
  dialogue,
}: {
  text: string;
  vocabulary: [string, string][];
  dialogue: string[];
}) {
  const { state } = useStore();
  const t = (key: Parameters<typeof learningText>[1]) =>
    learningText(state.locale, key);
  const [available, setAvailable] = useState(false),
    [url, setUrl] = useState(""),
    [error, setError] = useState("");
  const [rate, setRate] = useState(0.9),
    [consent, setConsent] = useState(false),
    [notice, setNotice] = useState("");
  const [recording, setRecording] = useState<Blob | null>(null),
    [key, setKey] = useState("");
  const audio = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const update = () => setAvailable(speechAvailable());
    update();
    window.speechSynthesis?.addEventListener("voiceschanged", update);
    return () => {
      window.speechSynthesis?.removeEventListener("voiceschanged", update);
      window.speechSynthesis?.cancel();
    };
  }, []);
  useEffect(() => {
    let active = true;
    setRecording(null);
    setUrl("");
    setConsent(false);
    setKey("");
    setNotice("");
    setError("");
    void audioTextKey(text)
      .then(async (k) => {
        const blob = await localAudio(k, "read");
        if (active) {
          setKey(k);
          if (blob) {
            setRecording(blob);
            setUrl(URL.createObjectURL(blob));
          }
        }
      })
      .catch(() => {
        /* In-memory playback still works without IndexedDB. */
      });
    return () => {
      active = false;
    };
  }, [text]);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  useEffect(() => {
    if (audio.current) audio.current.playbackRate = rate;
  }, [rate, url]);
  return (
    <details className="mt-4">
      <summary>{t("audioTitle")}</summary>
      <p>{t(available ? "voiceAvailable" : "voiceMissing")}</p>
      <label className="field mt-3">
        {t("speed")}
        <input
          type="number"
          min={0.7}
          max={1.2}
          step={0.1}
          value={rate}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (Number.isFinite(v)) setRate(Math.max(0.7, Math.min(1.2, v)));
          }}
        />
      </label>
      {available && (
        <div className="flex flex-wrap gap-3">
          {[
            ["speakText", text],
            ["speakWords", vocabulary.map((v) => v[0]).join(". ")],
            ["speakDialogue", dialogue.join(". ")],
          ].map(([label, value]) => (
            <button
              type="button"
              className="underline py-3"
              key={label}
              onClick={() => {
                if (!speak(value, { lang: "kk-KZ", rate }))
                  setError(t("voiceError"));
              }}
            >
              {t(label as "speakText" | "speakWords" | "speakDialogue")}
            </button>
          ))}
          <button
            type="button"
            className="underline py-3"
            onClick={() => window.speechSynthesis.cancel()}
          >
            {t("stop")}
          </button>
        </div>
      )}
      <label className="field mt-3">
        {t("recording")}
        <input
          type="file"
          accept="audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/webm"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            if (!f.type.startsWith("audio/") || f.size > 20_000_000) {
              setError(t("audioLimit"));
              return;
            }
            setRecording(f);
            setUrl(URL.createObjectURL(f));
            setError("");
            setNotice("");
            setConsent(false);
          }}
        />
      </label>
      <p className="content-note">{t("audioPrivacy")}</p>
      {url && (
        <>
          <audio
            ref={audio}
            className="max-w-full"
            controls
            src={url}
            aria-label={t("recording")}
          />
          <label className="flex gap-3 py-3">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            {t("cacheConsent")}
          </label>
          <button
            type="button"
            className="underline p-3"
            disabled={!consent || !recording || !key}
            onClick={async () => {
              try {
                await localAudio(key, "save", recording!);
                setNotice(t("cacheSaved"));
              } catch {
                setError(t("cacheError"));
              }
            }}
          >
            {t("cacheSave")}
          </button>
        </>
      )}
      <button
        type="button"
        className="underline p-3"
        disabled={!key}
        onClick={async () => {
          try {
            await localAudio(key, "delete");
            setRecording(null);
            setUrl("");
            setNotice("");
            setConsent(false);
          } catch {
            setError(t("cacheError"));
          }
        }}
      >
        {t("cacheRemove")}
      </button>
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
    </details>
  );
}
