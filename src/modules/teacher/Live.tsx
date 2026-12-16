"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { z } from "zod";
import { supabase } from "@/modules/auth/client";
import { draftSchema, type LessonDraft } from "./model";
import { useStore } from "@/lib/store";
import { editorialText } from "@/lib/editorial-i18n";
const roomSchema = z.object({
  id: z.string(),
  title: z.string(),
  state: z.enum(["Lobby", "Active", "Paused", "Finished"]),
  stage: z.number(),
  revision: z.number(),
  teacher: z.boolean(),
  code: z.string().nullable(),
  participants: z.number(),
  roster: z
    .array(
      z.object({
        number: z.number(),
        joinedAt: z.string(),
        submitted: z.boolean(),
        response: z.string().nullable(),
        correct: z.boolean().nullable(),
      }),
    )
    .nullable(),
  total: z.number(),
  task: z
    .object({
      id: z.string(),
      title: z.string(),
      text: z.string(),
      kind: z.string(),
    })
    .nullable(),
  explanation: z.string().nullable(),
  submitted: z.boolean(),
  report: z
    .array(
      z.object({
        stage: z.number(),
        responses: z.number(),
        graded: z.number(),
        correct: z.number(),
      }),
    )
    .nullable(),
});
type Room = z.infer<typeof roomSchema>;
export default function Live({ draft }: { draft?: LessonDraft }) {
  const interfaceLocale = useStore().state.locale;

  const { state } = useStore();
  const label = (kk: string, ru: string, en: string) =>
    state.locale === "kk" ? kk : state.locale === "ru" ? ru : en;
  const stateLabels = {
    Lobby: label("Күту залы", "Ожидание", "Lobby"),
    Active: label("Белсенді", "Активно", "Active"),
    Paused: label("Үзіліс", "Пауза", "Paused"),
    Finished: label("Аяқталды", "Завершено", "Finished"),
  };
  const kindLabels: Record<string, string> = {
    reading: label("Оқылым", "Чтение", "Reading"),
    writing: label("Жазылым", "Письмо", "Writing"),
    speaking: label("Айтылым", "Говорение", "Speaking"),
    listening: label("Тыңдалым", "Аудирование", "Listening"),
  };
  const [roomId, setRoomId] = useState("");
  const [presentation, setPresentation] = useState(false);
  const [room, setRoom] = useState<Room | null>(null);
  const [code, setCode] = useState("");
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const lastUser = useRef<string | null | undefined>(undefined);
  const authEpoch = useRef(0);
  useEffect(() => {
    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const uid = session?.user.id ?? null;
      if (
        event === "SIGNED_OUT" ||
        (lastUser.current !== undefined && lastUser.current !== uid)
      ) {
        authEpoch.current++;
        setBusy(false);
        setMessage("");
        setCode("");
        activeRoom.current = "";
        setRoomId("");
        setRoom(null);
        setAnswer("");
        setQr("");
        setPresentation(false);
        try {
          sessionStorage.removeItem("til-room-id");
        } catch {}
      }
      lastUser.current = uid;
    });
    return () => {
      authEpoch.current++;
      activeRoom.current = "";
      subscription.unsubscribe();
    };
  }, []);
  const activeRoom = useRef(roomId);
  activeRoom.current = roomId;
  useEffect(() => {
    const query = new URLSearchParams(window.location.search).get("room");
    if (query && /^[A-Fa-f0-9]{8}$/.test(query)) {
      // A scanned NEW invitation must never silently restore an unrelated room.
      setCode(query.toUpperCase());
      try {
        sessionStorage.removeItem("til-room-id");
      } catch {}
      return;
    }
    try {
      setRoomId(sessionStorage.getItem("til-room-id") ?? "");
    } catch {}
  }, []);
  const refresh = useCallback(async () => {
    if (!supabase || !roomId) return;
    const epoch = authEpoch.current;
    const { data, error } = await supabase.rpc("read_live_room", {
      p_room: roomId,
    });
    if (activeRoom.current !== roomId || epoch !== authEpoch.current) return;
    if (error) {
      setMessage(editorialText(state.locale, "live.23"));
      return;
    }
    const parsed = roomSchema.safeParse(data);
    if (!parsed.success) {
      setMessage(editorialText(state.locale, "live.23"));
      return;
    }
    setRoom((previous) =>
      previous?.id === parsed.data.id &&
      previous.revision > parsed.data.revision
        ? previous
        : parsed.data,
    );
    setMessage("");
  }, [roomId, state.locale]);
  useEffect(() => {
    if (!roomId || !supabase) return;
    const client = supabase;
    let cancelled = false;
    let connected = false;
    let inflight = false;
    let pending = false;
    // Coalesce bursts; never accept broadcast payloads as state.
    const reconcile = async () => {
      if (cancelled) return;
      if (inflight) {
        pending = true;
        return;
      }
      inflight = true;
      do {
        pending = false;
        await refresh();
      } while (pending && !cancelled);
      inflight = false;
    };
    const channel = client
      .channel(`room:${roomId}`, { config: { private: true } })
      .on("broadcast", { event: "invalidate" }, () => {
        void reconcile();
      })
      .subscribe((status) => {
        connected = status === "SUBSCRIBED";
        if (connected) void reconcile(); // recover events missed during reconnect
      });
    void reconcile();
    // Slow bounded recovery only, primary transport is private Realtime.
    const fallback = setInterval(() => {
      if (!connected) void reconcile();
    }, 30000);
    const recover = () => {
      if (document.visibilityState === "visible") void reconcile();
    };
    document.addEventListener("visibilitychange", recover);
    window.addEventListener("online", recover);
    return () => {
      cancelled = true;
      clearInterval(fallback);
      document.removeEventListener("visibilitychange", recover);
      window.removeEventListener("online", recover);
      void client.removeChannel(channel);
    };
  }, [roomId, refresh]);
  useEffect(() => {
    setAnswer("");
  }, [room?.stage]);
  useEffect(() => {
    if (!room?.code) return;
    let active = true;
    const url = `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/?room=${room.code}`;
    import("qrcode")
      .then((q) => q.toDataURL(url, { width: 220, margin: 2 }))
      .then((data) => {
        if (active) setQr(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [room?.code]);
  const connect = (id: string, epoch: number) => {
    if (epoch !== authEpoch.current) return;
    activeRoom.current = id;
    setRoom(null);
    setAnswer("");
    setQr("");
    setRoomId(id);
    try {
      sessionStorage.setItem("til-room-id", id);
    } catch {}
  };
  const action = async (fn: (epoch: number) => Promise<void>) => {
    const epoch = authEpoch.current;
    setBusy(true);
    try {
      await fn(epoch);
    } catch {
      if (epoch !== authEpoch.current) return;
      setMessage(
        state.locale === "kk"
          ? "Әрекет орындалмады. Сессияны, рұқсатты және байланысты тексеріп, бөлмені жаңартыңыз."
          : state.locale === "ru"
            ? "Действие не выполнено. Проверьте сессию, права и соединение; обновите комнату."
            : "Action failed. Check session, permissions and connection; refresh the room.",
      );
    } finally {
      if (epoch === authEpoch.current) setBusy(false);
    }
  };
  const control = (next: Room["state"], stage = room!.stage) =>
    action(async (epoch) => {
      const { error } = await supabase!.rpc("control_live_room", {
        p_room: roomId,
        p_state: next,
        p_stage: stage,
        p_revision: room!.revision,
      });
      if (error) throw error;
      if (epoch === authEpoch.current) await refresh();
    });
  if (presentation && room)
    return (
      <section
        ref={root}
        className="bg-paper text-ink min-h-[80dvh] p-6 sm:p-12 flex flex-col justify-center"
        style={{ aspectRatio: "16 / 9" }}
      >
        <p className="eyebrow">
          TIL · {Math.min(room.stage + 1, room.total)} / {room.total}
        </p>
        <h2 className="text-3xl sm:text-5xl font-semibold mt-5">
          {room.title}
        </h2>
        {room.state === "Lobby" && (
          <p className="text-2xl mt-6">
            {editorialText(state.locale, "live.15")}
          </p>
        )}
        {room.task && (
          <article className="mt-8">
            <h3 className="text-2xl sm:text-4xl">{room.task.title}</h3>
            <p
              className="text-xl sm:text-3xl whitespace-pre-wrap leading-relaxed mt-6"
              lang="kk"
            >
              {room.task.text}
            </p>
          </article>
        )}
        {room.explanation && (
          <p className="text-xl mt-6 whitespace-pre-wrap">{room.explanation}</p>
        )}
        <p className="mt-6 text-lg">
          {editorialText(state.locale, "live.16")}: {room.participants}
        </p>
        <button
          className="underline mt-8 self-start text-base"
          onClick={() => {
            setPresentation(false);
            if (document.fullscreenElement) void document.exitFullscreen();
          }}
        >
          {editorialText(state.locale, "live.17")}
        </button>
      </section>
    );
  if (!supabase)
    return (
      <section className="mt-8 notice">
        <h2 className="font-semibold">
          {editorialText(state.locale, "live.18")}
        </h2>
        <p>{editorialText(state.locale, "live.19")}</p>
      </section>
    );
  return (
    <section
      ref={root}
      className="bg-paper text-ink p-5 sm:p-8 mt-8 border border-line rounded-lg overflow-y-auto"
    >
      <p className="eyebrow">
        {editorialText(interfaceLocale, "interface.31")}
      </p>
      <h2 className="text-2xl font-semibold mt-3">
        {editorialText(state.locale, "live.20")}
      </h2>
      <p className="text-sm text-ink2 mt-3">
        {editorialText(state.locale, "live.21")}
      </p>
      {!room && (
        <div className="grid gap-4 mt-6">
          {draft && (
            <button
              disabled={busy || draft.status !== "reviewed"}
              className="btn-3d btn-Forest px-5 py-3"
              onClick={() =>
                action(async (epoch) => {
                  const parsed = draftSchema.parse(draft);
                  const { data, error } = await supabase!.rpc(
                    "create_live_room",
                    { p_draft: parsed },
                  );
                  if (error) throw error;
                  connect(z.string().uuid().parse(data), epoch);
                })
              }
            >
              {editorialText(state.locale, "live.22")}
            </button>
          )}
          <form
            className="flex flex-wrap gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              action(async (epoch) => {
                const { data, error } = await supabase!.rpc("join_live_room", {
                  p_code: code,
                });
                if (error) throw error;
                if (!data) throw Error(editorialText(state.locale, "live.23"));
                connect(z.string().uuid().parse(data), epoch);
              });
            }}
          >
            <label className="field flex-1">
              {editorialText(state.locale, "live.24")}
              <input
                autoCapitalize="characters"
                value={code}
                maxLength={8}
                pattern="[A-Fa-f0-9]{8}"
                required
                onChange={(e) => setCode(e.target.value.toUpperCase())}
              />
            </label>
            <button
              disabled={busy}
              className="btn-3d btn-Forest px-5 py-3 self-end"
            >
              {editorialText(state.locale, "live.25")}
            </button>
          </form>
        </div>
      )}
      {room && (
        <>
          <div className="flex flex-wrap justify-between gap-4 mt-6">
            <div>
              <p className="eyebrow">
                {stateLabels[room.state]} /{" "}
                {Math.min(room.stage + 1, room.total)} / {room.total}
              </p>
              <h3 className="text-3xl mt-2">{room.title}</h3>
            </div>
            <button
              className="underline"
              onClick={() => {
                setPresentation(true);
                root.current?.requestFullscreen().catch(() => {});
              }}
            >
              {editorialText(state.locale, "live.26")}
            </button>
          </div>
          {room.teacher && (
            <div className="flex flex-wrap gap-8 items-center my-7">
              {qr && (
                <img
                  width={180}
                  height={180}
                  src={qr}
                  alt={editorialText(state.locale, "live.27")}
                />
              )}
              <div>
                <p className="font-mono text-4xl sm:text-5xl tracking-wider">
                  {room.code}
                </p>
                <p className="mt-3">
                  {editorialText(state.locale, "live.28")}: {room.participants}
                </p>
                {room.roster && (
                  <details className="mt-3">
                    <summary>
                      {state.locale === "kk"
                        ? "Қатысушылар мен жауаптар"
                        : state.locale === "ru"
                          ? "Участники и ответы"
                          : "Participants and responses"}
                    </summary>
                    <ol>
                      {room.roster.map((member) => (
                        <li
                          key={member.number}
                          className="py-3 border-b border-line"
                        >
                          {state.locale === "kk"
                            ? "Қатысушы"
                            : state.locale === "ru"
                              ? "Участник"
                              : "Participant"}{" "}
                          {member.number} ·{" "}
                          {member.submitted
                            ? state.locale === "kk"
                              ? "Жіберілді"
                              : state.locale === "ru"
                                ? "Отправлено"
                                : "Submitted"
                            : state.locale === "kk"
                              ? "Жауап жоқ"
                              : state.locale === "ru"
                                ? "Нет ответа"
                                : "No response"}
                          {member.response && (
                            <p className="whitespace-pre-wrap">
                              {member.response}
                            </p>
                          )}
                          {member.submitted && member.correct === null && (
                            <p className="content-note">
                              {state.locale === "kk"
                                ? "Ашық жауап: мұғалімнің тексеруі қажет."
                                : state.locale === "ru"
                                  ? "Открытый ответ: нужна проверка преподавателя."
                                  : "Open response: teacher review required."}
                            </p>
                          )}
                        </li>
                      ))}
                    </ol>
                  </details>
                )}
              </div>
            </div>
          )}
          {room.task && (
            <article className="my-7 border-y border-line py-6">
              <p className="eyebrow">
                {kindLabels[room.task.kind] ?? room.task.kind}
              </p>
              <h3 className="text-3xl mt-3">{room.task.title}</h3>
              <p className="kz whitespace-pre-wrap text-xl sm:text-2xl leading-relaxed mt-5">
                {room.task.text}
              </p>
            </article>
          )}
          {room.explanation && (
            <p className="notice whitespace-pre-wrap">{room.explanation}</p>
          )}
          {room.teacher && room.state !== "Finished" && (
            <div className="flex flex-wrap gap-3 mt-6">
              <button
                disabled={busy}
                className="btn-3d btn-Forest px-4 py-3"
                onClick={() =>
                  control(room.state === "Active" ? "Paused" : "Active")
                }
              >
                {room.state === "Active"
                  ? editorialText(state.locale, "live.29")
                  : editorialText(state.locale, "live.30")}
              </button>
              <button
                disabled={busy || room.stage === 0}
                className="btn-3d btn-ghost3d px-4 py-3"
                onClick={() => control("Paused", room.stage - 1)}
              >
                ←
              </button>
              <button
                disabled={busy || room.stage + 1 >= room.total}
                className="btn-3d btn-ghost3d px-4 py-3"
                onClick={() => control("Paused", room.stage + 1)}
              >
                →
              </button>
              <button
                disabled={busy}
                className="btn-3d btn-ghost3d px-4 py-3"
                onClick={() => control("Finished")}
              >
                {editorialText(state.locale, "live.31")}
              </button>
            </div>
          )}
          {!room.teacher && room.state === "Active" && !room.submitted && (
            <form
              className="grid gap-4 mt-6"
              onSubmit={(e) => {
                e.preventDefault();
                action(async (epoch) => {
                  const { error } = await supabase!.rpc("submit_live_answer", {
                    p_room: roomId,
                    p_stage: room.stage,
                    p_response: answer,
                  });
                  if (error) throw error;
                  if (epoch === authEpoch.current) await refresh();
                });
              }}
            >
              <label className="field">
                {editorialText(state.locale, "live.32")}
                <textarea
                  required
                  maxLength={10000}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                />
              </label>
              <button disabled={busy} className="btn-3d btn-Forest px-5 py-3">
                {editorialText(state.locale, "live.33")}
              </button>
            </form>
          )}
          {!room.teacher && (
            <p className="text-ink2 mt-5" role="status">
              {room.submitted
                ? editorialText(state.locale, "live.34")
                : room.state === "Lobby"
                  ? editorialText(state.locale, "live.35")
                  : room.state !== "Active"
                    ? editorialText(state.locale, "live.36")
                    : ""}
            </p>
          )}
          {room.teacher && !!room.report?.length && (
            <section className="mt-7">
              <h3 className="text-xl">
                {editorialText(state.locale, "live.37")}
              </h3>
              {room.report.map((r) => (
                <p className="py-3 border-b border-line" key={r.stage}>
                  {r.stage + 1}: {r.responses}{" "}
                  {editorialText(state.locale, "live.38")} ·{" "}
                  {r.graded
                    ? `${r.correct}/${r.graded} ${editorialText(state.locale, "live.39")}`
                    : editorialText(state.locale, "live.40")}
                </p>
              ))}
              <button
                className="underline mt-4"
                onClick={() => {
                  const csv =
                    "stage,responses,graded,correct\n" +
                    room
                      .report!.map((r) =>
                        [r.stage + 1, r.responses, r.graded, r.correct].join(
                          ",",
                        ),
                      )
                      .join("\n");
                  const url = URL.createObjectURL(
                    new Blob([csv], { type: "text/csv;charset=utf-8" }),
                  );
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "til-class-report.csv";
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                CSV ↓
              </button>
            </section>
          )}
        </>
      )}
      <p role="status" className="text-wrong mt-4">
        {message}
      </p>
      {roomId && (
        <button
          className="underline mt-5"
          onClick={() => {
            setRoomId("");
            setRoom(null);
            sessionStorage.removeItem("til-room-id");
          }}
        >
          {editorialText(state.locale, "live.41")}
        </button>
      )}
    </section>
  );
}
