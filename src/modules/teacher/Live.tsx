"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { z } from "zod";
import { supabase } from "@/modules/auth/client";
import { draftSchema, type LessonDraft } from "./model";
import { useStore } from "@/lib/store";
const roomSchema = z.object({
  id: z.string(),
  title: z.string(),
  state: z.enum(["Lobby", "Active", "Paused", "Finished"]),
  stage: z.number(),
  revision: z.number(),
  teacher: z.boolean(),
  code: z.string().nullable(),
  participants: z.number(),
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
  const { state } = useStore();
  const ru = state.locale !== "en";
  const [roomId, setRoomId] = useState("");
  const [presentation, setPresentation] = useState(false);
  const [room, setRoom] = useState<Room | null>(null);
  const [code, setCode] = useState("");
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState("");
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    try {
      setRoomId(sessionStorage.getItem("til-room-id") ?? "");
    } catch {}
    const query = new URLSearchParams(window.location.search).get("room");
    if (query && /^[A-Fa-f0-9]{8}$/.test(query)) setCode(query.toUpperCase());
  }, []);
  const refresh = useCallback(async () => {
    if (!supabase || !roomId) return;
    const { data, error } = await supabase.rpc("read_live_room", {
      p_room: roomId,
    });
    if (error) {
      setMessage(error.message);
      return;
    }
    const parsed = roomSchema.safeParse(data);
    if (!parsed.success) {
      setMessage("Invalid room response");
      return;
    }
    setRoom((previous) =>
      previous?.id === parsed.data.id &&
      previous.revision > parsed.data.revision
        ? previous
        : parsed.data,
    );
    setMessage("");
  }, [roomId]);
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
  const connect = (id: string) => {
    setRoomId(id);
    try {
      sessionStorage.setItem("til-room-id", id);
    } catch {}
  };
  const action = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Service unavailable");
    } finally {
      setBusy(false);
    }
  };
  const control = (next: Room["state"], stage = room!.stage) =>
    action(async () => {
      const { error } = await supabase!.rpc("control_live_room", {
        p_room: roomId,
        p_state: next,
        p_stage: stage,
        p_revision: room!.revision,
      });
      if (error) throw error;
      await refresh();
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
            {ru ? "Ожидаем начала занятия" : "Waiting for the lesson"}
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
          {ru ? "Участников" : "Participants"}: {room.participants}
        </p>
        <button
          className="underline mt-8 self-start text-base"
          onClick={() => {
            setPresentation(false);
            if (document.fullscreenElement) void document.exitFullscreen();
          }}
        >
          {ru ? "Выйти из презентации" : "Exit presentation"}
        </button>
      </section>
    );
  if (!supabase)
    return (
      <section className="mt-8 notice">
        <h2 className="font-semibold">
          {ru ? "Интерактивные занятия" : "Live lessons"}
        </h2>
        <p>
          {ru
            ? "Нужны Supabase и миграция комнат. В этом режиме комната не создаётся и подключения учеников не имитируются."
            : "Requires Supabase and the rooms migration. No room is created and no participants are simulated in local mode."}
        </p>
      </section>
    );
  return (
    <section
      ref={root}
      className="bg-paper text-ink p-5 sm:p-8 mt-8 border border-line rounded-lg overflow-y-auto"
    >
      <p className="eyebrow">TIL LIVE / CLOUD PILOT</p>
      <h2 className="text-2xl font-semibold mt-3">
        {ru ? "Интерактивное занятие" : "Live lesson"}
      </h2>
      <p className="text-sm text-ink2 mt-3">
        {ru
          ? "Вход обязателен. Защищённые уведомления Realtime; состояние повторно читается из БД. При отсутствии соединения — резервный опрос раз в 30 секунд. Вернитесь после обрыва сети — текущее задание восстановится. Код действует 4 часа."
          : "Sign-in required. Private Realtime invalidations; authoritative state is read from the database. A 30-second fallback runs only while disconnected. Reconnect after a network interruption to recover the current task. Codes expire after 4 hours."}
      </p>
      {!room && (
        <div className="grid gap-4 mt-6">
          {draft && (
            <button
              disabled={busy || draft.status !== "reviewed"}
              className="btn-3d btn-Forest px-5 py-3"
              onClick={() =>
                action(async () => {
                  const parsed = draftSchema.parse(draft);
                  const { data, error } = await supabase!.rpc(
                    "create_live_room",
                    { p_draft: parsed },
                  );
                  if (error) throw error;
                  connect(z.string().uuid().parse(data));
                })
              }
            >
              {ru
                ? "Создать комнату из проверенного урока"
                : "Create room from reviewed lesson"}
            </button>
          )}
          <form
            className="flex flex-wrap gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              action(async () => {
                const { data, error } = await supabase!.rpc("join_live_room", {
                  p_code: code,
                });
                if (error) throw error;
                if (!data)
                  throw Error(
                    ru
                      ? "Код недействителен, истёк или превышен лимит попыток."
                      : "Code invalid, expired or join attempt limit reached.",
                  );
                connect(z.string().uuid().parse(data));
              });
            }}
          >
            <label className="field flex-1">
              {ru ? "Код занятия" : "Lesson code"}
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
              {ru ? "Подключиться" : "Join"}
            </button>
          </form>
        </div>
      )}
      {room && (
        <>
          <div className="flex flex-wrap justify-between gap-4 mt-6">
            <div>
              <p className="eyebrow">
                {room.state} / {Math.min(room.stage + 1, room.total)} /{" "}
                {room.total}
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
              {ru ? "Режим доски" : "Presentation mode"}
            </button>
          </div>
          {room.teacher && (
            <div className="flex flex-wrap gap-8 items-center my-7">
              {qr && (
                <img
                  width={180}
                  height={180}
                  src={qr}
                  alt={ru ? "QR подключения" : "Join QR code"}
                />
              )}
              <div>
                <p className="font-mono text-4xl sm:text-5xl tracking-wider">
                  {room.code}
                </p>
                <p className="mt-3">
                  {ru ? "Участников" : "Participants"}: {room.participants}
                </p>
              </div>
            </div>
          )}
          {room.task && (
            <article className="my-7 border-y border-line py-6">
              <p className="eyebrow">{room.task.kind}</p>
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
                  ? ru
                    ? "Остановить ответы"
                    : "Pause answers"
                  : ru
                    ? "Открыть ответы"
                    : "Open answers"}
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
                {ru ? "Завершить" : "Finish"}
              </button>
            </div>
          )}
          {!room.teacher && room.state === "Active" && !room.submitted && (
            <form
              className="grid gap-4 mt-6"
              onSubmit={(e) => {
                e.preventDefault();
                action(async () => {
                  const { error } = await supabase!.rpc("submit_live_answer", {
                    p_room: roomId,
                    p_stage: room.stage,
                    p_response: answer,
                  });
                  if (error) throw error;
                  await refresh();
                });
              }}
            >
              <label className="field">
                {ru ? "Ваш ответ" : "Your response"}
                <textarea
                  required
                  maxLength={10000}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                />
              </label>
              <button disabled={busy} className="btn-3d btn-Forest px-5 py-3">
                {ru ? "Отправить" : "Submit"}
              </button>
            </form>
          )}
          {!room.teacher && (
            <p className="text-ink2 mt-5" role="status">
              {room.submitted
                ? ru
                  ? "Ответ сохранён. Ожидайте преподавателя."
                  : "Response saved. Wait for your teacher."
                : room.state === "Lobby"
                  ? ru
                    ? "Ожидаем начала занятия."
                    : "Waiting for the lesson to start."
                  : room.state !== "Active"
                    ? ru
                      ? "Приём ответов закрыт."
                      : "Answers are closed."
                    : ""}
            </p>
          )}
          {room.teacher && !!room.report?.length && (
            <section className="mt-7">
              <h3 className="text-xl">
                {ru
                  ? "Результаты класса — только агрегаты"
                  : "Class results — aggregates only"}
              </h3>
              {room.report.map((r) => (
                <p className="py-3 border-b border-line" key={r.stage}>
                  {r.stage + 1}: {r.responses} {ru ? "ответов" : "responses"} ·{" "}
                  {r.graded
                    ? `${r.correct}/${r.graded} ${ru ? "по заданному критерию" : "met the defined criterion"}`
                    : ru
                      ? "без автоматической оценки"
                      : "ungraded"}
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
          {ru ? "Выйти из просмотра комнаты" : "Leave room view"}
        </button>
      )}
    </section>
  );
}
