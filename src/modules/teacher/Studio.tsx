"use client";
import { useEffect, useState } from "react";
import { ArrowUp, ArrowDown, Trash2, Plus } from "lucide-react";
import {
  draftSchema,
  emptyDraft,
  draftToExercises,
  validateDocument,
  type LessonDraft,
} from "./model";
import { supabase } from "@/modules/auth/client";
import Live from "./Live";
import LessonPlayer from "@/components/LessonPlayer";
import { useStore } from "@/lib/store";
export default function Studio() {
  const { state } = useStore();
  const ru = state.locale !== "en";
  const [draft, setDraft] = useState<LessonDraft | null>(null);
  const [library, setLibrary] = useState<LessonDraft[]>([]);
  const [source, setSource] = useState("");
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem("til-drafts-v1") ?? "[]");
      if (Array.isArray(data))
        setLibrary(data.filter((d) => draftSchema.safeParse(d).success));
    } catch {}
  }, []);
  const save = () => {
    const parsed = draftSchema.safeParse(draft);
    if (!parsed.success) {
      setMessage(
        parsed.error.issues
          .map((i) => `${i.path.join(".")}: ${i.message}`)
          .join("; "),
      );
      return;
    }
    const next = { ...parsed.data, revision: parsed.data.revision + 1 };
    const items = [...library.filter((d) => d.id !== next.id), next];
    try {
      localStorage.setItem(
        `til-draft-version:${next.id}:${draft!.revision}`,
        JSON.stringify(draft),
      );
      localStorage.setItem("til-drafts-v1", JSON.stringify(items));
      setLibrary(items);
      setDraft(next);
      setMessage(
        ru
          ? "Черновик сохранён в этом браузере. Не опубликован."
          : "Draft saved in this browser. Not published.",
      );
    } catch {
      setMessage(
        ru
          ? "Хранилище переполнено. Экспортируйте JSON."
          : "Storage is full. Export JSON.",
      );
    }
  };
  if (preview && draft)
    return (
      <LessonPlayer
        preview
        sessionKey={`studio-${draft.id}`}
        exercises={draftToExercises(draft)}
        title={draft.title}
        onExit={() => setPreview(false)}
        onFinish={() => (
          <button
            onClick={() => setPreview(false)}
            className="btn-3d btn-Forest px-5 py-3"
          >
            {ru ? "Вернуться к редактору" : "Back to editor"}
          </button>
        )}
      />
    );
  return (
    <div className="workspace">
      <p className="eyebrow">TIL / TEACHER STUDIO / LOCAL DRAFTS</p>
      <h1 className="editorial-title mt-4">
        {ru ? "Пространство преподавателя." : "Space to teach."}
      </h1>
      <p className="notice mt-7">
        {ru
          ? "Локальный редактор доступен для ознакомления, но не выдаёт преподавательских прав. Публикация, классы и ИИ требуют подтверждения роли на сервере. Никаких фиктивных учеников и результатов."
          : "The local editor is open for exploration; it does not grant teacher permissions. Publishing, classes and AI require a server-verified role. No simulated students or results."}
      </p>
      <div className="flex flex-wrap gap-3 mt-7">
        <button
          onClick={() => setDraft(emptyDraft())}
          className="btn-3d btn-Forest px-5 py-3"
        >
          <Plus className="inline w-4 h-4 mr-2" />
          {ru ? "Новый урок" : "New lesson"}
        </button>
        <label className="btn-3d btn-ghost3d px-5 py-3 cursor-pointer">
          {ru ? "Импорт JSON" : "Import JSON"}
          <input
            type="file"
            accept=".json,application/json"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                if (file.size > 300000) throw Error("JSON limit: 300 KB");
                setDraft(draftSchema.parse(JSON.parse(await file.text())));
                setMessage("");
              } catch {
                setMessage(
                  ru
                    ? "Файл не соответствует схеме урока."
                    : "Invalid lesson schema.",
                );
              }
              e.target.value = "";
            }}
          />
        </label>
      </div>
      {library.length > 0 && (
        <section className="mt-7 border-y border-line py-4">
          <h2 className="font-semibold">
            {ru ? "Моя локальная библиотека" : "My local library"}
          </h2>
          {library.map((d) => (
            <button
              key={d.id}
              className="lesson-row"
              onClick={() => setDraft(d)}
            >
              {d.title}
              <span className="text-sm text-ink2">
                v{d.revision} · {d.status}
              </span>
            </button>
          ))}
        </section>
      )}
      {draft && (
        <div className="grid gap-6 mt-8">
          <div className="grid sm:grid-cols-[1fr_100px] gap-4">
            <label className="field">
              {ru ? "Тема" : "Title"}
              <input
                maxLength={300}
                value={draft.title}
                onChange={(e) =>
                  setDraft({ ...draft, title: e.target.value, status: "draft" })
                }
              />
            </label>
            <label className="field">
              {ru ? "Класс" : "Grade"}
              <input
                type="number"
                min={1}
                max={11}
                value={draft.grade}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    grade: Number(e.target.value),
                    status: "draft",
                  })
                }
              />
            </label>
          </div>
          <label className="field">
            {ru ? "Образовательные цели" : "Learning objectives"}
            <textarea
              maxLength={3000}
              value={draft.objectives}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  objectives: e.target.value,
                  status: "draft",
                })
              }
            />
          </label>
          {draft.blocks.map((b, index) => (
            <section
              key={b.id}
              className="border border-line rounded-lg p-5 grid gap-4"
            >
              <div className="flex flex-wrap gap-2 items-center">
                <b className="mr-auto">
                  {index + 1} / {b.kind}
                </b>
                {[-1, 1].map((dir) => (
                  <button
                    type="button"
                    key={dir}
                    disabled={
                      index + dir < 0 || index + dir >= draft.blocks.length
                    }
                    aria-label={dir === -1 ? "Move up" : "Move down"}
                    className="p-2 disabled:opacity-30"
                    onClick={() => {
                      const blocks = [...draft.blocks];
                      [blocks[index], blocks[index + dir]] = [
                        blocks[index + dir],
                        blocks[index],
                      ];
                      setDraft({ ...draft, blocks, status: "draft" });
                    }}
                  >
                    {dir === -1 ? (
                      <ArrowUp className="w-5 h-5" />
                    ) : (
                      <ArrowDown className="w-5 h-5" />
                    )}
                  </button>
                ))}
                <button
                  aria-label="Remove block"
                  className="p-2 text-wrong"
                  disabled={draft.blocks.length === 1}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      blocks: draft.blocks.filter((x) => x.id !== b.id),
                      status: "draft",
                    })
                  }
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
              {(["title", "text", "explanation"] as const).map((key) => (
                <label key={key} className="field">
                  {key === "title"
                    ? ru
                      ? "Заголовок"
                      : "Heading"
                    : key === "text"
                      ? ru
                        ? "Материал / инструкция"
                        : "Material / instruction"
                      : ru
                        ? "Объяснение и критерии"
                        : "Explanation and rubric"}
                  <textarea
                    maxLength={
                      key === "text" ? 10000 : key === "title" ? 300 : 3000
                    }
                    value={b[key]}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        status: "draft",
                        blocks: draft.blocks.map((x) =>
                          x.id === b.id ? { ...x, [key]: e.target.value } : x,
                        ),
                      })
                    }
                  />
                </label>
              ))}
              <label className="field">
                {ru
                  ? "Допустимые ответы, по одному на строке. Пусто — без автоматической оценки."
                  : "Accepted answers, one per line. Empty = no automatic grading."}
                <textarea
                  value={b.accepted.join("\n")}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      status: "draft",
                      blocks: draft.blocks.map((x) =>
                        x.id === b.id
                          ? {
                              ...x,
                              accepted: e.target.value
                                .split("\n")
                                .filter(Boolean),
                            }
                          : x,
                      ),
                    })
                  }
                />
              </label>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="field">
                  {ru ? "Навык" : "Skill"}
                  <select
                    value={b.kind}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        status: "draft",
                        blocks: draft.blocks.map((x) =>
                          x.id === b.id
                            ? { ...x, kind: e.target.value as typeof b.kind }
                            : x,
                        ),
                      })
                    }
                  >
                    {["reading", "writing", "speaking", "listening"].map(
                      (k) => (
                        <option key={k}>{k}</option>
                      ),
                    )}
                  </select>
                </label>
                <label className="field">
                  {ru ? "Минуты" : "Minutes"}
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={b.minutes}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        status: "draft",
                        blocks: draft.blocks.map((x) =>
                          x.id === b.id
                            ? { ...x, minutes: Number(e.target.value) }
                            : x,
                        ),
                      })
                    }
                  />
                </label>
              </div>
            </section>
          ))}
          <button
            className="btn-3d btn-ghost3d px-5 py-3 justify-self-start"
            onClick={() =>
              setDraft({
                ...draft,
                blocks: [
                  ...draft.blocks,
                  { ...emptyDraft().blocks[0], title: "Новый блок" },
                ],
                status: "draft",
              })
            }
          >
            {ru ? "Добавить блок" : "Add block"}
          </button>
          <label className="flex gap-3 items-center">
            <input
              type="checkbox"
              checked={draft.status === "reviewed"}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  status: e.target.checked ? "reviewed" : "draft",
                })
              }
            />
            {ru
              ? "Я проверил материал (локальная отметка, не публикация)"
              : "I reviewed the material (local label, not publication)"}
          </label>
          <div className="flex flex-wrap gap-3">
            <button onClick={save} className="btn-3d btn-Forest px-5 py-3">
              {ru ? "Сохранить версию" : "Save version"}
            </button>
            <button
              className="btn-3d btn-ghost3d px-5 py-3"
              onClick={() => {
                const parsed = draftSchema.safeParse(draft);
                if (parsed.success) setPreview(true);
                else setMessage(parsed.error.message);
              }}
            >
              {ru ? "Предпросмотр" : "Preview"}
            </button>
            <button
              className="btn-3d btn-ghost3d px-5 py-3"
              onClick={() => {
                const blob = new Blob([JSON.stringify(draft, null, 2)], {
                  type: "application/json",
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `til-lesson-${draft.id}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              {ru ? "Экспорт JSON" : "Export JSON"}
            </button>
          </div>
          <Live draft={draft} />
          <section className="mt-4 border-t border-line pt-6">
            <h2 className="text-xl font-semibold">
              {ru
                ? "ИИ-ассистент / исходный план"
                : "AI assistant / source plan"}
            </h2>
            <p className="text-sm text-ink2 mt-3">
              {ru
                ? "Текст и TXT до 200 КБ. Не загружайте персональные данные учеников. PDF, DOCX и OCR пока не поддерживаются. ИИ доступен только после настройки серверной функции и подтверждения роли."
                : "Paste text or TXT up to 200 KB. Do not upload student personal data. PDF, DOCX and OCR are not supported yet. AI needs a configured server function and a verified teacher role."}
            </p>
            <input
              className="mt-4 max-w-full"
              type="file"
              accept=".txt,text/plain"
              aria-label="Source TXT"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const error = validateDocument(file.name, file.size);
                if (error) {
                  setMessage(error);
                  return;
                }
                setSource(await file.text());
              }}
            />
            <label className="field mt-4">
              {ru
                ? "План без персональных данных"
                : "Plan without personal data"}
              <textarea
                maxLength={30000}
                value={source}
                onChange={(e) => setSource(e.target.value)}
              />
            </label>
            <button
              disabled={!supabase || busy || !source.trim()}
              className="btn-3d btn-Forest px-5 py-3 mt-4"
              onClick={async () => {
                setBusy(true);
                setMessage("");
                try {
                  const { data, error } = await supabase!.functions.invoke(
                    "generate-lesson",
                    {
                      body: {
                        source,
                        title: draft.title,
                        grade: draft.grade,
                        objectives: draft.objectives,
                      },
                    },
                  );
                  if (error) throw error;
                  const result = draftSchema.parse(data);
                  setDraft({ ...result, status: "draft" });
                  setMessage(
                    ru
                      ? "ИИ-черновик: проверьте каждый блок перед использованием."
                      : "AI draft: review every block before use.",
                  );
                } catch (e) {
                  setMessage(
                    e instanceof Error ? e.message : "Generation failed",
                  );
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy ? "…" : ru ? "Создать ИИ-черновик" : "Generate AI draft"}
            </button>
          </section>
        </div>
      )}
      <p role="status" className="notice mt-6">
        {message ||
          (ru
            ? "Черновики хранятся на устройстве. Экспортируйте JSON для резервного копирования."
            : "Drafts stay on this device. Export JSON for backup.")}
      </p>
    </div>
  );
}
