"use client";
import { useEffect, useState, useRef } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase, redirectUrl } from "./client";
import { useStore, DEFAULT_STATE } from "@/lib/store";
import { migrateState } from "@/modules/assessment/migration";
import { p } from "@/lib/product-i18n";

export default function Account() {
  const { state, patch } = useStore();
  const t = (kk: string, ru: string, en: string) =>
    state.locale === "kk" ? kk : state.locale === "ru" ? ru : en;
  const [session, setSession] = useState<Session | null>(null);
  const [mode, setMode] = useState<"login" | "signup" | "reset" | "update">(
    "login",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [cloudExists, setCloudExists] = useState<boolean | null>(null);
  const identity = useRef<string | null>(null);
  useEffect(() => {
    if (!supabase) return;
    let active = true,
      authObserved = false;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active || authObserved) return;
      identity.current = data.session?.user.id ?? null;
      if (error)
        setMessage(
          t(
            "Сессия оқылмады. Қайта кіріңіз.",
            "Не удалось прочитать сессию. Войдите заново.",
            "Could not read session. Sign in again.",
          ),
        );
      setSession(data.session);
    });
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      authObserved = true;
      identity.current = s?.user.id ?? null;
      setPassword("");
      setSession(s);
      setCloudExists(null);
      if (event === "PASSWORD_RECOVERY") setMode("update");
    });
    return () => {
      active = false;
      identity.current = null;
      data.subscription.unsubscribe();
    };
  }, []);
  const action = async (fn: () => Promise<void>) => {
    setBusy(true);
    setMessage("");
    try {
      await fn();
    } catch {
      setMessage(
        t(
          "Әрекет орындалмады. Қосылымды, кіру деректерін және аккаунт рұқсатын тексеріп, қайталаңыз.",
          "Действие не выполнено. Проверьте соединение, данные входа и права аккаунта; повторите попытку.",
          "Action failed. Check connection, sign-in details and account permissions, then retry.",
        ),
      );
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
          {t(
            "Бұлттық қосылым бапталмаған. Google және электрондық пошта арқылы кіру платформа иесі Supabase-ті қосқаннан кейін қолжетімді болады. Сабақтар мен сөздік осы құрылғыда сақтала береді. Бұл режим бұлтта аккаунт ашпайды.",
            "Облачное подключение не настроено. Вход через Google и email станет доступен после подключения Supabase владельцем платформы. Ваши уроки и словарь продолжают сохраняться локально. Это не регистрация в облаке.",
            "Cloud access is not configured. Google and email sign-in require the operator to connect Supabase. Lessons and your notebook continue to work locally. No cloud account is created in this mode.",
          )}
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
                  ? t(
                      "Электрондық поштаңызды тексеріңіз.",
                      "Проверьте вашу почту.",
                      "Check your email.",
                    )
                  : t("Дайын.", "Готово.", "Done."),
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
                  ? t("Кіру", "Вход", "Sign in")
                  : m === "signup"
                    ? t("Тіркелу", "Регистрация", "Sign up")
                    : t(
                        "Құпиясөзді қалпына келтіру",
                        "Восстановить пароль",
                        "Reset password",
                      )}
              </button>
            ))}
          </div>
          {mode !== "update" && (
            <label className="field">
              {t("Электрондық пошта", "Электронная почта", "Email")}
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
              {t(
                "Құпиясөз (кемінде 12 таңба)",
                "Пароль (не менее 12 символов)",
                "Password (at least 12 characters)",
              )}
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
            {t("Жалғастыру", "Продолжить", "Continue")}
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
            {t(
              "Қонақ тарихы тек сіздің сұрауыңызбен көшіріледі. Бастапқы til-state-v1 жойылмайды. Көшірме расталған мектеп бағалауы емес.",
              "Перенос гостевой истории — только по вашему запросу. Оригинал til-state-v1 не удаляется. Снимок не является подтверждённой школьной успеваемостью.",
              "Guest history transfer is opt-in. The original til-state-v1 backup is retained. A personal snapshot is not verified school assessment data.",
            )}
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
                if (identity.current !== session.user.id) return;
                if (error) throw error;
                setCloudExists(!!data);
                setMessage(
                  data
                    ? t(
                        "Бұлтта тарих бар. Оны қалпына келтіруге болады; деректерді қорғау үшін үстінен жазу өшірілген.",
                        "В облаке уже есть история. Можно восстановить её; перезапись отключена для защиты данных.",
                        "A cloud snapshot exists. Restore it below; overwriting is disabled to protect existing data.",
                      )
                    : t(
                        "Бұлттық көшірме жоқ. Құрылғыдағы тарихты көшіруге болады.",
                        "Облачного снимка нет. Можно перенести локальную историю.",
                        "No cloud snapshot yet. You can transfer local history.",
                      ),
                );
              })
            }
          >
            {t(
              "Бұлттағы тарихты тексеру",
              "Проверить облачную историю",
              "Check cloud history",
            )}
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
                  if (identity.current !== session.user.id) return;
                  if (error) throw error;
                  setCloudExists(true);
                  setMessage(
                    t(
                      "Тарих бір рет көшірілді. Қайталанған жазбалар жасалмады.",
                      "История перенесена один раз. Дубликаты не созданы.",
                      "History transferred once. No duplicate records created.",
                    ),
                  );
                })
              }
            >
              {t(
                "Қонақ тарихын көшіру",
                "Перенести гостевую историю",
                "Transfer guest history",
              )}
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
                      t(
                        "Құрылғыдағы тарихты бұлттық көшірмемен алмастыру керек пе?",
                        "Заменить локальную историю облачным снимком?",
                        "Replace local history with the cloud snapshot?",
                      ),
                    )
                  )
                    return;
                  const { data, error } = await client
                    .from("learner_snapshots")
                    .select("payload")
                    .eq("user_id", session.user.id)
                    .single();
                  if (identity.current !== session.user.id) return;
                  if (error) throw error;
                  localStorage.setItem(
                    "til-before-cloud-restore",
                    JSON.stringify(state),
                  );
                  patch(migrateState(data.payload, DEFAULT_STATE));
                  setMessage(
                    t(
                      "Қалпына келтірілді. Құрылғыдағы сақтық көшірме сақталды.",
                      "Восстановлено. Локальная резервная копия сохранена.",
                      "Restored. A local backup was retained.",
                    ),
                  );
                })
              }
            >
              {t(
                "Көшірмені осы құрылғыда қалпына келтіру",
                "Восстановить снимок на устройстве",
                "Restore snapshot to this device",
              )}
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
            {t("Шығу", "Выйти", "Sign out")}
          </button>
          <button
            disabled={busy}
            className="text-wrong underline text-left"
            onClick={() =>
              action(async () => {
                if (
                  !window.confirm(
                    t(
                      "Бұлттағы аккаунт пен оған байланысты барлық деректерді жою керек пе?",
                      "Удалить облачный аккаунт и все связанные данные?",
                      "Delete your cloud account and all associated data?",
                    ),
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
            {t(
              "Бұлттағы аккаунтты жою",
              "Удалить облачный аккаунт",
              "Delete cloud account",
            )}
          </button>
        </div>
      )}
      <p role="status" className="mt-5 text-ink2 break-words">
        {busy ? t("Күте тұрыңыз…", "Подождите…", "Please wait…") : message}
      </p>
    </div>
  );
}
