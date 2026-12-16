"use client";
import { editorialText } from "@/lib/editorial-i18n";
import { useEffect, useState, useRef } from "react";
import { z } from "zod";
import { supabase } from "@/modules/auth/client";
import { useStore } from "@/lib/store";
import { draftSchema, type LessonDraft } from "./model";
const material = z.object({
  id: z.string().uuid(),
  owner: z.boolean(),
  revision: z.number().int(),
  status: z.enum([
    "Draft",
    "PendingReview",
    "ChangesRequested",
    "Approved",
    "Published",
  ]),
  draft: draftSchema,
  events: z.array(
    z.object({
      revision: z.number(),
      action: z.string(),
      note: z.string(),
      at: z.string(),
      checks: z.unknown(),
    }),
  ),
  publications: z.array(
    z.object({
      revision: z.number(),
      draft: draftSchema,
      publishedAt: z.string(),
    }),
  ),
});
const schema = z.object({
  teacher: z.boolean(),
  reviewer: z.boolean(),
  administrator: z.boolean(),
  materials: z.array(material),
});
const publishedSchema = z.array(
  z.object({
    id: z.string().uuid(),
    revision: z.number(),
    draft: draftSchema,
    publishedAt: z.string(),
  }),
);
const checkLabels = {
  objectives: [
    "Оқу мақсаты мен мазмұн сәйкес",
    "Цели соответствуют содержанию",
    "Objectives match content",
  ],
  language: [
    "Қазақ тілі тексерілді",
    "Казахский язык проверен",
    "Kazakh language checked",
  ],
  age: [
    "Жасқа сай және қауіпсіз",
    "Соответствует возрасту и безопасно",
    "Age-appropriate and safe",
  ],
  answers: [
    "Жауап пен кері байланыс тексерілді",
    "Ответы и обратная связь проверены",
    "Answers and feedback checked",
  ],
  permissions: [
    "Дереккөз бен рұқсат тексерілді",
    "Источники и права проверены",
    "Sources and permissions checked",
  ],
  audio: [
    "Тыңдалымда рұқсатты аудио бар немесе тыңдалым жоқ",
    "Для аудирования есть разрешённая запись либо аудирования нет",
    "Listening has permitted audio, or no listening is assigned",
  ],
} as const;
export default function CloudReview({
  draft,
  onLoad,
}: {
  draft: LessonDraft | null;
  onLoad: (d: LessonDraft) => void;
}) {
  const interfaceLocale = useStore().state.locale;

  const { state } = useStore();
  const i = state.locale === "kk" ? 0 : state.locale === "ru" ? 1 : 2;
  const t = (kk: string, ru: string, en: string) => [kk, ru, en][i];
  const [data, setData] = useState<z.infer<typeof schema> | null>(null),
    [published, setPublished] = useState<z.infer<typeof publishedSchema>>([]),
    [selected, setSelected] = useState(""),
    [note, setNote] = useState(""),
    [checks, setChecks] = useState<Record<string, boolean>>({}),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const current = data?.materials.find((m) => m.id === selected);
  const statusLabels = {
    Draft: t("Жоба", "Черновик", "Draft"),
    PendingReview: t("Тексеруді күтуде", "Ожидает проверки", "Pending review"),
    ChangesRequested: t("Түзету қажет", "Нужны изменения", "Changes requested"),
    Approved: t("Мақұлданды", "Одобрено", "Approved"),
    Published: t("Жарияланды", "Опубликовано", "Published"),
  };
  const actionLabels: Record<string, string> = {
    save: t("Сақталды", "Сохранено", "Saved"),
    submit: t(
      "Тексеруге жіберілді",
      "Передано на проверку",
      "Submitted for review",
    ),
    "request-changes": t(
      "Түзету сұралды",
      "Запрошены изменения",
      "Changes requested",
    ),
    approve: t("Мақұлданды", "Одобрено", "Approved"),
    publish: t("Жарияланды", "Опубликовано", "Published"),
  };
  const authEpoch = useRef(0);
  async function refresh() {
    if (!supabase) return;
    const epoch = authEpoch.current;
    const [a, b] = await Promise.all([
      supabase.rpc("read_editorial_materials"),
      supabase.rpc("read_published_editorial"),
    ]);
    if (epoch !== authEpoch.current) return;
    if (a.error || b.error) throw Error();
    setData(schema.parse(a.data));
    setPublished(publishedSchema.parse(b.data));
  }
  async function act(fn: () => Promise<void>) {
    const epoch = authEpoch.current;
    setBusy(true);
    setMessage("");
    try {
      await fn();
      if (epoch !== authEpoch.current) return;
      await refresh();
      if (epoch !== authEpoch.current) return;
      setChecks({});
      setNote("");
      setMessage(
        t("Серверде сақталды.", "Сохранено на сервере.", "Saved on server."),
      );
    } catch {
      if (epoch !== authEpoch.current) return;
      setMessage(
        t(
          "Орындалмады. Кіруді, рөлді, нұсқаны және миграцияларды тексеріп, жаңартыңыз. Өзгерістер жіберілді деп есептемеңіз.",
          "Не выполнено. Проверьте вход, роль, версию и миграции; обновите данные. Не считайте изменения отправленными.",
          "Not completed. Check sign-in, role, revision and migrations; refresh. Do not assume changes were submitted.",
        ),
      );
    } finally {
      if (epoch === authEpoch.current) setBusy(false);
    }
  }
  useEffect(() => {
    if (!supabase) return;
    let mounted = true;
    const auth = supabase.auth.onAuthStateChange(() => {
      if (mounted) {
        authEpoch.current++;
        setNote("");
        setChecks({});
        setBusy(false);
        setMessage("");
        setData(null);
        setPublished([]);
        setSelected("");
      }
    });
    return () => {
      mounted = false;
      authEpoch.current++;
      auth.data.subscription.unsubscribe();
    };
  }, []);
  async function transition(action: string) {
    if (!current) return;
    await act(async () => {
      const { error } = await supabase!.rpc("transition_editorial_material", {
        p_id: current.id,
        p_revision: current.revision,
        p_action: action,
        p_note: note,
        p_checks: checks,
      });
      if (error) throw error;
    });
  }
  return (
    <details
      className="mt-6 border-t border-line py-5"
      aria-label={editorialText(interfaceLocale, "interface.30")}
    >
      <summary>
        {t(
          "Серверлік тексеру және жариялау",
          "Серверная проверка и публикация",
          "Server review and publication",
        )}
      </summary>
      <p className="notice mt-3">
        {t(
          "Жергілікті тексеруден бөлек. Мақұлдау үшін автордан басқа расталған әдіскер; жариялау үшін әкімші қажет. Бұлттық тексеру әлі жүргізілмеді.",
          "Отдельно от локальной проверки. Для одобрения нужен подтверждённый методист, не автор; для публикации — администратор. Облачная проверка ещё не проведена.",
          "Separate from local review. Approval requires a verified reviewer other than the author; publication requires an administrator. Cloud acceptance is still pending.",
        )}
      </p>
      {!supabase ? (
        <p>
          {t(
            "Сервер бапталмаған.",
            "Сервер не настроен.",
            "Backend is not configured.",
          )}
        </p>
      ) : (
        <>
          <button
            className="underline py-3"
            disabled={busy}
            onClick={() => void act(async () => {})}
          >
            {t(
              "Серверден жаңарту",
              "Обновить с сервера",
              "Refresh from server",
            )}
          </button>
          {data && (
            <>
              {data.teacher && draft && (
                <button
                  className="btn-3d btn-ghost3d px-4 py-3"
                  disabled={busy}
                  onClick={() =>
                    void act(async () => {
                      const epoch = authEpoch.current;
                      const same =
                        current?.owner && current.draft.id === draft.id;
                      const { data: id, error } = await supabase!.rpc(
                        "save_editorial_material",
                        {
                          p_id: same ? current.id : null,
                          p_revision: same ? current.revision : 0,
                          p_draft: draft,
                        },
                      );
                      if (error) throw error;
                      if (epoch !== authEpoch.current) return;
                      setSelected(z.string().uuid().parse(id));
                    })
                  }
                >
                  {t(
                    "Ағымдағы жобаны серверге сақтау",
                    "Сохранить текущий черновик на сервер",
                    "Save current draft to server",
                  )}
                </button>
              )}
              <ul className="mt-3">
                {data.materials.map((m) => (
                  <li key={m.id}>
                    <button
                      className="lesson-row"
                      disabled={busy}
                      aria-pressed={selected === m.id}
                      onClick={() => {
                        setSelected(m.id);
                        setChecks({});
                        setNote("");
                        onLoad(structuredClone(m.draft));
                      }}
                    >
                      {m.draft.title} · {m.revision} · {statusLabels[m.status]}
                    </button>
                  </li>
                ))}
              </ul>
              {!data.materials.length && (
                <p>
                  {t(
                    "Қолжетімді материал жоқ.",
                    "Нет доступных материалов.",
                    "No accessible materials.",
                  )}
                </p>
              )}
              {current && (
                <section className="mt-4">
                  <h3>
                    {current.draft.title} · {current.revision} ·{" "}
                    {statusLabels[current.status]}
                  </h3>
                  <p className="content-note">
                    {t(
                      "Әрекет серверде сақталған осы нұсқаға қолданылады. Жергілікті түзетулерді алдымен серверге сақтаңыз.",
                      "Действие относится к этой сохранённой серверной версии. Сначала сохраните локальные правки на сервер.",
                      "Actions apply to this saved server revision. Save local edits to the server first.",
                    )}
                  </p>
                  <label className="field mt-3">
                    {t(
                      "Тексеру пікірі",
                      "Комментарий проверки",
                      "Review comment",
                    )}
                    <textarea
                      value={note}
                      maxLength={5000}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </label>
                  {data.reviewer &&
                    !current.owner &&
                    current.status === "PendingReview" && (
                      <fieldset>
                        <legend>
                          {t(
                            "Нұсқаны тексеру",
                            "Проверка версии",
                            "Revision checks",
                          )}
                        </legend>
                        {Object.entries(checkLabels).map(([key, label]) => (
                          <label key={key} className="flex gap-3 py-2">
                            <input
                              type="checkbox"
                              checked={checks[key] ?? false}
                              onChange={(e) =>
                                setChecks({
                                  ...checks,
                                  [key]: e.target.checked,
                                })
                              }
                            />
                            {label[i]}
                          </label>
                        ))}
                      </fieldset>
                    )}
                  <div className="flex flex-wrap gap-3 mt-3">
                    {current.owner &&
                      ["Draft", "ChangesRequested"].includes(
                        current.status,
                      ) && (
                        <button
                          disabled={busy || !note.trim()}
                          className="btn-3d btn-ghost3d px-4 py-3"
                          onClick={() => void transition("submit")}
                        >
                          {t(
                            "Тексеруге жіберу",
                            "Передать на серверную проверку",
                            "Submit for server review",
                          )}
                        </button>
                      )}
                    {data.reviewer &&
                      !current.owner &&
                      current.status === "PendingReview" && (
                        <>
                          <button
                            disabled={busy || !note.trim()}
                            className="btn-3d btn-ghost3d px-4 py-3"
                            onClick={() => void transition("request-changes")}
                          >
                            {t(
                              "Түзетуге қайтару",
                              "Вернуть на доработку",
                              "Request changes",
                            )}
                          </button>
                          <button
                            disabled={
                              busy ||
                              !note.trim() ||
                              !Object.keys(checkLabels).every((k) => checks[k])
                            }
                            className="btn-3d btn-ghost3d px-4 py-3"
                            onClick={() => void transition("approve")}
                          >
                            {t(
                              "Нұсқаны мақұлдау",
                              "Одобрить версию",
                              "Approve revision",
                            )}
                          </button>
                        </>
                      )}
                    {data.administrator && current.status === "Approved" && (
                      <button
                        disabled={busy || !note.trim()}
                        className="btn-3d btn-ghost3d px-4 py-3"
                        onClick={() => void transition("publish")}
                      >
                        {t(
                          "Мақұлданған нұсқаны жариялау",
                          "Опубликовать одобренную версию",
                          "Publish approved revision",
                        )}
                      </button>
                    )}
                  </div>
                  <ol className="mt-3">
                    {current.events.map((e, n) => (
                      <li key={n}>
                        {new Date(e.at).toLocaleString(state.locale)} ·{" "}
                        {e.revision} · {actionLabels[e.action] ?? e.action}
                        <p className="whitespace-pre-wrap">{e.note}</p>
                      </li>
                    ))}
                  </ol>
                </section>
              )}
              <h3 className="mt-5">
                {t(
                  "Жарияланған өзгермейтін нұсқалар",
                  "Опубликованные неизменяемые версии",
                  "Published immutable versions",
                )}
              </h3>
              {published.map((p) => (
                <button
                  key={`${p.id}:${p.revision}`}
                  className="lesson-row"
                  onClick={() => {
                    setSelected("");
                    onLoad({
                      ...structuredClone(p.draft),
                      id: crypto.randomUUID(),
                      revision: 1,
                      status: "draft",
                    });
                  }}
                >
                  {p.draft.title} · {p.revision} ·{" "}
                  {t(
                    "Жаңа жоба ретінде көшіру",
                    "Копировать как новый черновик",
                    "Copy as a new draft",
                  )}
                </button>
              ))}
              {!published.length && (
                <p>
                  {t(
                    "Жарияланған материал жоқ.",
                    "Нет опубликованных материалов.",
                    "No published materials.",
                  )}
                </p>
              )}
            </>
          )}
        </>
      )}
      <p role="status">{message}</p>
    </details>
  );
}
