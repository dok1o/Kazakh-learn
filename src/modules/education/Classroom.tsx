"use client";
import { editorialText } from "@/lib/editorial-i18n";
import { useEffect, useState, useRef } from "react";
import { z } from "zod";
import { supabase } from "@/modules/auth/client";
import { useStore } from "@/lib/store";
const dashboardSchema = z.object({
  teacher: z.boolean(),
  classes: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      grade: z.number(),
      program: z.string(),
      archived: z.boolean(),
      currentTopic: z.string(),
      managementRevision: z.number().int(),
      teacher: z.boolean(),
      inviteCode: z.string().nullable(),
      members: z.array(z.string()),
    }),
  ),
  assignments: z.array(
    z.object({
      id: z.string(),
      classId: z.string(),
      title: z.string(),
      kind: z.string(),
      instructions: z.string(),
      rubric: z.string(),
      dueAt: z.string().nullable(),
      work: z.array(
        z.object({
          studentId: z.string(),
          status: z.string(),
          response: z.string(),
          feedback: z.string(),
          version: z.number(),
        }),
      ),
    }),
  ),
});
type Dashboard = z.infer<typeof dashboardSchema>;
const statuses: Record<string, [string, string, string]> = {
  Assigned: ["Тағайындалды", "Назначено", "Assigned"],
  "In Progress": ["Орындалуда", "В работе", "In progress"],
  Submitted: ["Жіберілді", "Сдано", "Submitted"],
  "Under Review": ["Тексерілуде", "На проверке", "Under review"],
  Reviewed: ["Тексерілді", "Проверено", "Reviewed"],
  "Revision Requested": ["Түзету қажет", "На доработку", "Revision requested"],
};
const kinds: Record<string, [string, string, string]> = {
  reading: ["Оқылым", "Чтение", "Reading"],
  listening: ["Тыңдалым", "Аудирование", "Listening"],
  speaking: ["Айтылым", "Говорение", "Speaking"],
  writing: ["Жазылым", "Письмо", "Writing"],
  grammar: ["Грамматика", "Грамматика", "Grammar"],
  project: ["Жоба", "Проект", "Project"],
  interactive: [
    "Интерактивті тапсырма",
    "Интерактивное задание",
    "Interactive",
  ],
};
export default function Classroom() {
  const interfaceLocale = useStore().state.locale;

  const { state } = useStore();
  const li = state.locale === "kk" ? 0 : state.locale === "en" ? 2 : 1;
  const l = (kk: string, ru: string, en: string) => [kk, ru, en][li];
  const [data, setData] = useState<Dashboard | null>(null),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [uid, setUid] = useState("");
  const [texts, setTexts] = useState<Record<string, string>>({}),
    [history, setHistory] = useState(""),
    [qr, setQr] = useState("");
  const authEpoch = useRef(0);
  async function refresh() {
    if (!supabase) return;
    const epoch = authEpoch.current;
    const { data, error } = await supabase.rpc("school_dashboard");
    if (epoch !== authEpoch.current) return;
    if (error) throw error;
    setData(dashboardSchema.parse(data));
  }
  async function act(fn: () => Promise<void>) {
    const epoch = authEpoch.current;
    setBusy(true);
    setMessage("");
    try {
      await fn();
      if (epoch !== authEpoch.current) return;
      await refresh();
    } catch {
      if (epoch !== authEpoch.current) return;
      setMessage(
        l(
          "Әрекет орындалмады. Кіруді, рұқсатты және деректердің жаңа нұсқасын тексеріңіз.",
          "Действие не выполнено. Проверьте вход, права и актуальность данных.",
          "Action failed. Check sign-in, permissions and current data.",
        ),
      );
    } finally {
      if (epoch === authEpoch.current) setBusy(false);
    }
  }
  useEffect(() => {
    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      authEpoch.current++;
      setUid(session?.user.id ?? "");
      setData(null);
      setTexts({});
      setHistory("");
      setQr("");
      setMessage("");
      setBusy(false);
      // Auth callbacks must not await another Supabase auth request.
      if (session) queueMicrotask(() => void act(async () => {}));
    });
    return () => {
      authEpoch.current++;
      subscription.unsubscribe();
    };
  }, []);
  if (!supabase)
    return (
      <p className="notice mt-6">
        {l(
          "Сыныптар үшін мектептің бекітілген сервері қажет. Жергілікті режим қосылуды еліктемейді.",
          "Для классов нужен согласованный сервер школы. Локальный режим не имитирует подключения.",
          "Classes require an approved school backend. Local mode does not simulate connections.",
        )}
      </p>
    );
  if (!uid)
    return (
      <p className="notice mt-6">
        {l(
          "Сыныптармен жұмыс істеу үшін аккаунтқа кіріңіз.",
          "Войдите в аккаунт для работы с классами.",
          "Sign in through Account to use classes.",
        )}
      </p>
    );
  const workAction = (
    a: string,
    s: string,
    v: number,
    status: string,
    text: string,
  ) =>
    act(async () => {
      const { error } = await supabase!.rpc("update_assignment_work", {
        p_assignment: a,
        p_student: s,
        p_version: v,
        p_status: status,
        p_text: text,
      });
      if (error) throw error;
    });
  return (
    <section className="mt-8 border-t border-line pt-6">
      <h2 className="text-2xl font-semibold">
        {l(
          "Сыныптар және тапсырмалар",
          "Классы и задания",
          "Classes and assignments",
        )}
      </h2>
      <p className="content-note">
        {l(
          "AI ұсынысы ресми баға емес. Бұл нұсқада жауаптар мәтін түрінде; аудио және файл жүктеу жоқ.",
          "AI-предложение не является официальной оценкой. Ответы в этой версии — текстовые; загрузки аудио и файлов нет.",
          "AI suggestions are not official grades. This version accepts text responses; no audio or file uploads.",
        )}
      </p>
      <p role="status">{message}</p>
      <button
        disabled={busy}
        className="underline py-3"
        onClick={() => void act(async () => {})}
      >
        {l("Жаңарту", "Обновить", "Refresh")}
      </button>
      <form
        className="flex flex-wrap gap-3 items-end"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          void act(async () => {
            const { data, error } = await supabase!.rpc("join_school_class", {
              p_code: f.get("code"),
            });
            if (error || !data) throw Error();
          });
        }}
      >
        <label className="field">
          {l("Сынып коды", "Код класса", "Class code")}
          <input
            name="code"
            required
            maxLength={12}
            pattern="[a-fA-F0-9]{12}"
            autoComplete="off"
          />
        </label>
        <button disabled={busy} className="btn-3d btn-Forest px-5 py-3">
          {l("Қосылу", "Вступить", "Join")}
        </button>
      </form>
      {data?.teacher && (
        <details className="mt-5">
          <summary>{l("Сынып құру", "Создать класс", "Create class")}</summary>
          <form
            className="grid gap-4 mt-4"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              void act(async () => {
                const { error } = await supabase!
                  .from("school_classes")
                  .insert({
                    teacher_id: uid,
                    title: f.get("title"),
                    grade: Number(f.get("grade")),
                    program_id: f.get("program"),
                  });
                if (error) throw error;
              });
            }}
          >
            <label className="field">
              {l("Атауы", "Название", "Title")}
              <input name="title" required maxLength={100} />
            </label>
            <label className="field">
              {l("Сынып", "Класс", "Grade")}
              <input
                name="grade"
                type="number"
                min={1}
                max={11}
                defaultValue={11}
                required
              />
            </label>
            <label className="field">
              {l("Бағдарлама", "Программа", "Program")}
              <select name="program">
                <option value="399-annex84-11-nonkk">
                  {editorialText(interfaceLocale, "interface.41")}
                </option>
                <option value="manual">
                  {l(
                    "Мұғалімнің жеке жоспары",
                    "План учителя",
                    "Teacher-defined plan",
                  )}
                </option>
              </select>
            </label>
            <button
              disabled={busy}
              className="btn-3d btn-Forest px-5 py-3 justify-self-start"
            >
              {l("Құру", "Создать", "Create")}
            </button>
          </form>
        </details>
      )}
      {data?.classes.map((c) => (
        <article className="border-b border-line py-6" key={c.id}>
          <h3 className="text-xl font-semibold">
            {c.title} · {c.grade}
          </h3>
          <p>
            {c.archived
              ? l("Мұрағатта", "В архиве", "Archived")
              : l("Белсенді", "Активен", "Active")}
          </p>
          <p className="mt-3">
            {l("Ағымдағы тақырып", "Текущая тема", "Current topic")}:{" "}
            {c.currentTopic ||
              l("Әлі берілмеген", "Пока не назначена", "Not assigned yet")}
          </p>
          {c.teacher && (
            <>
              <details className="mt-3">
                <summary>
                  {l("Сыныпты басқару", "Управление классом", "Manage class")}
                </summary>
                {(
                  [
                    [
                      "topic",
                      l("Ағымдағы тақырып", "Текущая тема", "Current topic"),
                      c.currentTopic,
                      500,
                    ],
                    [
                      "rename",
                      l(
                        "Сынып атауын өзгерту",
                        "Переименовать класс",
                        "Rename class",
                      ),
                      c.title,
                      100,
                    ],
                  ] as const
                ).map(([action, label, value, max]) => (
                  <form
                    key={`${c.id}:${c.managementRevision}:${action}`}
                    className="grid gap-3 mt-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const input = new FormData(e.currentTarget).get("value");
                      void act(async () => {
                        const { error } = await supabase!.rpc(
                          "manage_school_class",
                          {
                            p_class: c.id,
                            p_revision: c.managementRevision,
                            p_action: action,
                            p_value: input,
                          },
                        );
                        if (error) throw error;
                      });
                    }}
                  >
                    <label className="field">
                      {label}
                      <input
                        name="value"
                        required
                        maxLength={max}
                        defaultValue={value}
                      />
                    </label>
                    <button
                      disabled={busy || c.archived}
                      className="underline py-3"
                    >
                      {l("Сақтау", "Сохранить", "Save")}
                    </button>
                  </form>
                ))}
                <button
                  disabled={busy || c.archived}
                  className="underline py-3"
                  onClick={() =>
                    void act(async () => {
                      const { error } = await supabase!.rpc(
                        "manage_school_class",
                        {
                          p_class: c.id,
                          p_revision: c.managementRevision,
                          p_action: "rotate-invite",
                          p_value: "",
                        },
                      );
                      if (error) throw error;
                      setQr("");
                    })
                  }
                >
                  {l(
                    "Шақыру кодын жаңарту (ескі код тоқтайды)",
                    "Обновить код приглашения (старый перестанет работать)",
                    "Rotate invitation (old code stops working)",
                  )}
                </button>
                <ul>
                  {c.members.map((id, i) => (
                    <li key={id} className="flex flex-wrap gap-3 items-center">
                      {l("Қатысушы", "Участник", "Member")} {i + 1} ·{" "}
                      {id.slice(0, 8)}
                      <button
                        disabled={busy}
                        className="underline py-3"
                        onClick={() => {
                          if (
                            !window.confirm(
                              l(
                                "Қатысушыны сыныптан шығару керек пе? Жұмыс тарихы сақталады.",
                                "Исключить участника из класса? История работ сохранится.",
                                "Remove member from class? Work history is retained.",
                              ),
                            )
                          )
                            return;
                          void act(async () => {
                            const { error } = await supabase!.rpc(
                              "manage_school_class",
                              {
                                p_class: c.id,
                                p_revision: c.managementRevision,
                                p_action: "remove-member",
                                p_value: id,
                              },
                            );
                            if (error) throw error;
                          });
                        }}
                      >
                        {l(
                          "Сыныптан шығару",
                          "Исключить из класса",
                          "Remove from class",
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
              <section
                className="mt-4"
                aria-label={l(
                  "Сынып жұмыстарының қорытындысы",
                  "Сводка работ класса",
                  "Class work summary",
                )}
              >
                <h4 className="font-semibold">
                  {l(
                    "Орындалу барысы (баға емес)",
                    "Ход выполнения (не оценки)",
                    "Completion progress (not grades)",
                  )}
                </h4>
                {Object.entries(statuses).map(([status, label]) => (
                  <p key={status}>
                    {label[li]}:{" "}
                    {
                      data.assignments
                        .filter((a) => a.classId === c.id)
                        .flatMap((a) => a.work)
                        .filter((w) => w.status === status).length
                    }
                  </p>
                ))}
                <p>
                  {l(
                    "Мерзімі өткен, әлі жіберілмеген",
                    "Просрочено и ещё не сдано",
                    "Past due and not yet submitted",
                  )}
                  :{" "}
                  {
                    data.assignments
                      .filter(
                        (a) =>
                          a.classId === c.id &&
                          a.dueAt &&
                          Date.parse(a.dueAt) < Date.now(),
                      )
                      .flatMap((a) => a.work)
                      .filter((w) =>
                        [
                          "Assigned",
                          "In Progress",
                          "Revision Requested",
                        ].includes(w.status),
                      ).length
                  }
                </p>
                <button
                  className="underline py-3"
                  onClick={() => {
                    const quote = (v: unknown) =>
                      `"${String(v ?? "")
                        .replace(/^([\s]*[=+@-])/, "'$1")
                        .replace(/"/g, '""')}"`;
                    const rows = [
                      [
                        "assignment_id",
                        "title",
                        "member_id",
                        "status",
                        "version",
                        "due_at",
                      ],
                      ...data.assignments
                        .filter((a) => a.classId === c.id)
                        .flatMap((a) =>
                          a.work.map((w) => [
                            a.id,
                            a.title,
                            w.studentId,
                            w.status,
                            w.version,
                            a.dueAt,
                          ]),
                        ),
                    ];
                    const url = URL.createObjectURL(
                      new Blob(
                        [
                          "\uFEFF" +
                            rows
                              .map((r) => r.map(quote).join(","))
                              .join("\r\n"),
                        ],
                        { type: "text/csv;charset=utf-8" },
                      ),
                    );
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = "til-class-progress.csv";
                    link.click();
                    setTimeout(() => URL.revokeObjectURL(url), 0);
                  }}
                >
                  {l(
                    "Барысын CSV түрінде экспорттау",
                    "Экспорт хода выполнения CSV",
                    "Export progress CSV",
                  )}
                </button>
                <p className="content-note">
                  {l(
                    "Экспортта қатысушы идентификаторлары бар. Тек рұқсатты жерде сақтаңыз. Мәтін жауаптары қосылмайды; үлгерім бағасы есептелмейді.",
                    "Экспорт содержит идентификаторы участников. Храните только в разрешённом месте. Текстовые ответы не включаются; оценки успеваемости не вычисляются.",
                    "Export includes member identifiers. Store only in an approved location. Responses are excluded; no achievement grades are inferred.",
                  )}
                </p>
              </section>
              <p>
                {l("Қатысушылар саны", "Участников", "Members")}:{" "}
                {c.members.length}
              </p>
              <p>
                {l("Шақыру коды", "Код приглашения", "Invite code")}:{" "}
                {c.inviteCode}
              </p>
              <div className="flex flex-wrap gap-5">
                <button
                  disabled={busy}
                  className="underline py-3"
                  onClick={() =>
                    void act(async () => {
                      const { error } = await supabase!
                        .from("school_classes")
                        .update({ archived: !c.archived })
                        .eq("id", c.id);
                      if (error) throw error;
                    })
                  }
                >
                  {c.archived
                    ? l("Қалпына келтіру", "Восстановить", "Restore")
                    : l("Мұрағаттау", "Архивировать", "Archive")}
                </button>
                <button
                  className="underline py-3"
                  onClick={() => {
                    const epoch = authEpoch.current;
                    void import("qrcode")
                      .then((q) => q.toDataURL(c.inviteCode!, { width: 220 }))
                      .then((value) => {
                        if (authEpoch.current === epoch) setQr(value);
                      });
                  }}
                >
                  {l("Кодтың QR бейнесі", "QR кода", "QR of code")}
                </button>
              </div>
              {!c.archived && (
                <details>
                  <summary>
                    {l(
                      "Тапсырма тағайындау",
                      "Назначить задание",
                      "Assign work",
                    )}
                  </summary>
                  <form
                    className="grid gap-4 mt-4"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const f = new FormData(e.currentTarget);
                      const recipients = f.getAll("students");
                      void act(async () => {
                        const { error } = await supabase!.rpc(
                          "create_assignment",
                          {
                            p_class: c.id,
                            p_title: f.get("title"),
                            p_kind: f.get("kind"),
                            p_instructions: f.get("instructions"),
                            p_rubric: f.get("rubric"),
                            p_due: f.get("due")
                              ? new Date(String(f.get("due"))).toISOString()
                              : null,
                            p_students: recipients.length ? recipients : null,
                          },
                        );
                        if (error) throw error;
                      });
                    }}
                  >
                    <label className="field">
                      {l("Атауы", "Название", "Title")}
                      <input name="title" maxLength={300} required />
                    </label>
                    <label className="field">
                      {l("Түрі", "Тип", "Type")}
                      <select name="kind">
                        {Object.entries(kinds).map(([key, label]) => (
                          <option key={key} value={key}>
                            {label[li]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      {l(
                        "Нұсқаулық пен материал",
                        "Инструкция и материал",
                        "Instructions and material",
                      )}
                      <textarea
                        name="instructions"
                        required
                        maxLength={20000}
                      />
                    </label>
                    <label className="field">
                      {l("Бағалау өлшемдері", "Критерии", "Rubric")}
                      <textarea name="rubric" required maxLength={10000} />
                    </label>
                    <label className="field">
                      {l(
                        "Мерзімі (осы құрылғы уақыты)",
                        "Срок (часовой пояс устройства)",
                        "Due (device timezone)",
                      )}
                      <input name="due" type="datetime-local" />
                    </label>
                    <fieldset>
                      <legend>
                        {l(
                          "Барлығына: ешкімді белгілемеңіз. Таңдауға: қатысушыларды белгілеңіз.",
                          "Всему классу: не отмечайте никого. Для подгруппы отметьте участников.",
                          "Leave unchecked for everyone; select members for a subset.",
                        )}
                      </legend>
                      {c.members.map((id, i) => (
                        <label key={id} className="flex gap-3 py-2">
                          <input name="students" value={id} type="checkbox" />
                          {l("Қатысушы", "Участник", "Member")} {i + 1} ·{" "}
                          {id.slice(0, 8)}
                        </label>
                      ))}
                    </fieldset>
                    <button
                      disabled={busy}
                      className="btn-3d btn-Forest px-5 py-3 justify-self-start"
                    >
                      {l("Тағайындау", "Назначить", "Assign")}
                    </button>
                  </form>
                </details>
              )}
            </>
          )}
        </article>
      ))}
      {qr && (
        <div>
          <img
            src={qr}
            width={220}
            height={220}
            alt={l(
              "Сынып кодының QR бейнесі",
              "QR с кодом класса",
              "Class code QR",
            )}
          />
          <button className="underline py-3" onClick={() => setQr("")}>
            {l("Жабу", "Закрыть", "Close")}
          </button>
        </div>
      )}
      {data?.assignments.map((a) => {
        const teacher = data.classes.some(
          (c) => c.id === a.classId && c.teacher,
        );
        return (
          <article className="border-b border-line py-6" key={a.id}>
            <h3 className="text-xl font-semibold">{a.title}</h3>
            <p>{kinds[a.kind]?.[li]}</p>
            {a.dueAt && <p>{new Date(a.dueAt).toLocaleString(state.locale)}</p>}
            <p className="whitespace-pre-wrap mt-3">{a.instructions}</p>
            <p className="whitespace-pre-wrap mt-3">{a.rubric}</p>
            {teacher && a.work.every((w) => w.version === 0) && (
              <details className="mt-4">
                <summary>
                  {l(
                    "Жұмыс басталғанға дейін тапсырманы өзгерту",
                    "Изменить задание до начала работы",
                    "Edit assignment before work starts",
                  )}
                </summary>
                <form
                  className="grid gap-3 mt-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    void act(async () => {
                      const due = String(f.get("due") ?? "");
                      const { error } = await supabase!.rpc("edit_assignment", {
                        p_assignment: a.id,
                        p_title: f.get("title"),
                        p_instructions: f.get("instructions"),
                        p_rubric: f.get("rubric"),
                        p_due: due ? new Date(due).toISOString() : null,
                      });
                      if (error) throw error;
                    });
                  }}
                >
                  <label className="field">
                    {l("Атауы", "Название", "Title")}
                    <input
                      name="title"
                      required
                      maxLength={300}
                      defaultValue={a.title}
                    />
                  </label>
                  <label className="field">
                    {l("Нұсқаулық", "Инструкция", "Instructions")}
                    <textarea
                      name="instructions"
                      required
                      maxLength={20000}
                      defaultValue={a.instructions}
                    />
                  </label>
                  <label className="field">
                    {l("Бағалау өлшемдері", "Критерии", "Rubric")}
                    <textarea
                      name="rubric"
                      required
                      maxLength={10000}
                      defaultValue={a.rubric}
                    />
                  </label>
                  <label className="field">
                    {l(
                      "Мерзім (құрылғы уақыты)",
                      "Срок (время устройства)",
                      "Due (device time)",
                    )}
                    <input
                      name="due"
                      type="datetime-local"
                      defaultValue={
                        a.dueAt
                          ? new Date(
                              Date.parse(a.dueAt) -
                                new Date(a.dueAt).getTimezoneOffset() * 60000,
                            )
                              .toISOString()
                              .slice(0, 16)
                          : ""
                      }
                    />
                  </label>
                  <button disabled={busy} className="underline py-3">
                    {l(
                      "Өзгерістерді сақтау",
                      "Сохранить изменения",
                      "Save changes",
                    )}
                  </button>
                </form>
              </details>
            )}
            {a.work.map((w, i) => {
              const key = `${a.id}/${w.studentId}/${w.version}`;
              const value = texts[key] ?? (teacher ? w.feedback : w.response);
              return (
                <section className="border-t border-line mt-4 py-4" key={key}>
                  <h4 className="font-semibold">
                    {teacher
                      ? `${l("Қатысушы", "Участник", "Member")} ${i + 1}`
                      : ""}{" "}
                    · {statuses[w.status]?.[li]}
                  </h4>
                  {teacher && (
                    <p className="whitespace-pre-wrap">{w.response}</p>
                  )}
                  {w.feedback && <p className="notice mt-3">{w.feedback}</p>}
                  <label className="field mt-3">
                    {teacher
                      ? l(
                          "Мұғалім пікірі",
                          "Комментарий учителя",
                          "Teacher feedback",
                        )
                      : l("Жауап нұсқасы", "Черновик ответа", "Response draft")}
                    <textarea
                      value={value}
                      maxLength={teacher ? 10000 : 30000}
                      onChange={(e) =>
                        setTexts((t) => ({ ...t, [key]: e.target.value }))
                      }
                    />
                  </label>
                  <div className="flex flex-wrap gap-5">
                    {(teacher
                      ? ["Under Review", "Reviewed", "Revision Requested"]
                      : ["In Progress", "Submitted"]
                    ).map((status) => (
                      <button
                        disabled={busy}
                        className="underline py-3"
                        key={status}
                        onClick={() =>
                          void workAction(
                            a.id,
                            w.studentId,
                            w.version,
                            status,
                            value,
                          )
                        }
                      >
                        {statuses[status][li]}
                      </button>
                    ))}
                    <button
                      disabled={busy}
                      className="underline py-3"
                      onClick={() =>
                        void act(async () => {
                          const epoch = authEpoch.current;
                          const { data, error } = await supabase!.rpc(
                            "read_assignment_history",
                            { p_assignment: a.id, p_student: w.studentId },
                          );
                          if (error) throw error;
                          if (epoch === authEpoch.current)
                            setHistory(JSON.stringify(data, null, 2));
                        })
                      }
                    >
                      {l(
                        "Нұсқалар тарихы",
                        "История версий",
                        "Version history",
                      )}
                    </button>
                  </div>
                </section>
              );
            })}
          </article>
        );
      })}
      {history && (
        <details open>
          <summary>
            {l(
              "Техникалық нұсқалар экспорты (JSON)",
              "Технический экспорт версий (JSON)",
              "Technical version export (JSON)",
            )}
          </summary>
          <pre className="whitespace-pre-wrap break-all text-sm">{history}</pre>
          <button className="underline py-3" onClick={() => setHistory("")}>
            {l("Жабу", "Закрыть", "Close")}
          </button>
        </details>
      )}
    </section>
  );
}
