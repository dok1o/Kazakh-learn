"use client";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase, redirectUrl } from "./client";
import { useStore, DEFAULT_STATE } from "@/lib/store";
import { migrateState } from "@/modules/assessment/migration";
import { p } from "@/lib/product-i18n";

export default function Account() {
  const { state, patch } = useStore();
  const ru = state.locale === "ru";
  const [session, setSession] = useState<Session | null>(null);
  const [mode, setMode] = useState<"login" | "signup" | "reset" | "update">(
    "login",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [cloudExists, setCloudExists] = useState<boolean | null>(null);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) setMessage(error.message);
      setSession(data.session);
    });
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY") setMode("update");
    });
    return () => data.subscription.unsubscribe();
  }, []);
  const action = async (fn: () => Promise<void>) => {
    setBusy(true);
    setMessage("");
    try {
      await fn();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Service unavailable");
    } finally {
      setBusy(false);
    }
  };
  if (!supabase)
    return (
      <div className="workspace workspace-narrow">
        <p className="eyebrow">TIL / ACCOUNT</p>
        <h1 className="editorial-title mt-3">{p(state.locale, "account")}</h1>
        <p className="notice mt-8">
          {ru
            ? "Облачное подключение не настроено. Вход через Google и email станет доступен после подключения Supabase владельцем платформы. Ваши уроки и словарь продолжают сохраняться локально. Это не регистрация в облаке."
            : "Cloud access is not configured. Google and email sign-in require the operator to connect Supabase. Lessons and your notebook continue to work locally. No cloud account is created in this mode."}
        </p>
      </div>
    );
  const client = supabase;
  return (
    <div className="workspace workspace-narrow">
      <p className="eyebrow">TIL / ACCOUNT</p>
      <h1 className="editorial-title mt-3">{p(state.locale, "account")}</h1>
      {!session || mode === "update" ? (
        <form
          className="grid gap-5 mt-8 max-w-md"
          onSubmit={(e) => {
            e.preventDefault();
            action(async () => {
              const result =
                mode === "signup"
                  ? await client.auth.signUp({
                      email,
                      password,
                      options: { emailRedirectTo: redirectUrl() },
                    })
                  : mode === "reset"
                    ? await client.auth.resetPasswordForEmail(email, {
                        redirectTo: redirectUrl(),
                      })
                    : mode === "update"
                      ? await client.auth.updateUser({ password })
                      : await client.auth.signInWithPassword({
                          email,
                          password,
                        });
              if (result.error) throw result.error;
              setMessage(
                mode === "signup" || mode === "reset"
                  ? ru
                    ? "Проверьте вашу почту."
                    : "Check your email."
                  : ru
                    ? "Готово."
                    : "Done.",
              );
            });
          }}
        >
          <div className="flex flex-wrap gap-4 text-sm">
            {(["login", "signup", "reset"] as const).map((m) => (
              <button
                type="button"
                key={m}
                onClick={() => setMode(m)}
                className={mode === m ? "underline" : "text-ink2"}
              >
                {m === "login"
                  ? ru
                    ? "Вход"
                    : "Sign in"
                  : m === "signup"
                    ? ru
                      ? "Регистрация"
                      : "Sign up"
                    : ru
                      ? "Восстановить пароль"
                      : "Reset password"}
              </button>
            ))}
          </div>
          {mode !== "update" && (
            <label className="field">
              Email
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={254}
              />
            </label>
          )}
          {mode !== "reset" && (
            <label className="field">
              {ru
                ? "Пароль (не менее 12 символов)"
                : "Password (at least 12 characters)"}
              <input
                type="password"
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                required
                minLength={12}
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
          )}
          <button disabled={busy} className="btn-3d btn-Forest py-3">
            {ru ? "Продолжить" : "Continue"}
          </button>
          <button
            type="button"
            disabled={busy}
            className="btn-3d btn-ghost3d py-3"
            onClick={() =>
              action(async () => {
                const { error } = await client.auth.signInWithOAuth({
                  provider: "google",
                  options: { redirectTo: redirectUrl() },
                });
                if (error) throw error;
              })
            }
          >
            Google
          </button>
        </form>
      ) : (
        <div className="mt-8 grid gap-5">
          <p>{session.user.email}</p>
          <p className="notice">
            {ru
              ? "Перенос гостевой истории — только по вашему запросу. Оригинал til-state-v1 не удаляется. Снимок не является подтверждённой школьной успеваемостью."
              : "Guest history transfer is opt-in. The original til-state-v1 backup is retained. A personal snapshot is not verified school assessment data."}
          </p>
          <button
            disabled={busy}
            className="btn-3d btn-ghost3d px-4 py-3"
            onClick={() =>
              action(async () => {
                const { data, error } = await client
                  .from("learner_snapshots")
                  .select("payload")
                  .eq("user_id", session.user.id)
                  .maybeSingle();
                if (error) throw error;
                setCloudExists(!!data);
                setMessage(
                  data
                    ? ru
                      ? "В облаке уже есть история. Можно восстановить её; перезапись отключена для защиты данных."
                      : "A cloud snapshot exists. Restore it below; overwriting is disabled to protect existing data."
                    : ru
                      ? "Облачного снимка нет. Можно перенести локальную историю."
                      : "No cloud snapshot yet. You can transfer local history.",
                );
              })
            }
          >
            {ru ? "Проверить облачную историю" : "Check cloud history"}
          </button>
          {cloudExists === false && (
            <button
              disabled={busy}
              className="btn-3d btn-Forest px-4 py-3"
              onClick={() =>
                action(async () => {
                  const { error } = await client
                    .from("learner_snapshots")
                    .insert({ user_id: session.user.id, payload: state });
                  if (error) throw error;
                  setCloudExists(true);
                  setMessage(
                    ru
                      ? "История перенесена один раз. Дубликаты не созданы."
                      : "History transferred once. No duplicate records created.",
                  );
                })
              }
            >
              {ru ? "Перенести гостевую историю" : "Transfer guest history"}
            </button>
          )}
          {cloudExists && (
            <button
              disabled={busy}
              className="btn-3d btn-ghost3d px-4 py-3"
              onClick={() =>
                action(async () => {
                  if (
                    !window.confirm(
                      ru
                        ? "Заменить локальную историю облачным снимком?"
                        : "Replace local history with the cloud snapshot?",
                    )
                  )
                    return;
                  const { data, error } = await client
                    .from("learner_snapshots")
                    .select("payload")
                    .eq("user_id", session.user.id)
                    .single();
                  if (error) throw error;
                  localStorage.setItem(
                    "til-before-cloud-restore",
                    JSON.stringify(state),
                  );
                  patch(migrateState(data.payload, DEFAULT_STATE));
                  setMessage(
                    ru
                      ? "Восстановлено. Локальная резервная копия сохранена."
                      : "Restored. A local backup was retained.",
                  );
                })
              }
            >
              {ru
                ? "Восстановить снимок на устройстве"
                : "Restore snapshot to this device"}
            </button>
          )}
          <button
            disabled={busy}
            className="underline text-left"
            onClick={() =>
              action(async () => {
                const { error } = await client.auth.signOut();
                if (error) throw error;
                setCloudExists(null);
              })
            }
          >
            {ru ? "Выйти" : "Sign out"}
          </button>
          <button
            disabled={busy}
            className="text-wrong underline text-left"
            onClick={() =>
              action(async () => {
                if (
                  !window.confirm(
                    ru
                      ? "Удалить облачный аккаунт и все связанные данные?"
                      : "Delete your cloud account and all associated data?",
                  )
                )
                  return;
                const { error } =
                  await client.functions.invoke("delete-account");
                if (error) throw error;
                await client.auth.signOut();
              })
            }
          >
            {ru ? "Удалить облачный аккаунт" : "Delete cloud account"}
          </button>
        </div>
      )}
      <p role="status" className="mt-5 text-ink2 break-words">
        {busy ? (ru ? "Подождите…" : "Please wait…") : message}
      </p>
    </div>
  );
}
