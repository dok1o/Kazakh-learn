"use client";
import { editorialText } from "@/lib/editorial-i18n";
import { useEffect, useState, useRef } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase, redirectUrl } from "./client";
import { useStore, DEFAULT_STATE } from "@/lib/store";
import { migrateState } from "@/modules/assessment/migration";
import { p } from "@/lib/product-i18n";

export default function Account() {
  const interfaceLocale = useStore().state.locale;

  const { state, patch, cloudSyncStatus, enableCloudSync, disableCloudSync } =
    useStore();
  const [snapshotRevision, setSnapshotRevision] = useState<number | null>(null);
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
  const authEpoch = useRef(0);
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
      const uid = s?.user.id ?? null;
      if (identity.current !== uid) {
        authEpoch.current++;
        setMessage("");
        setBusy(false);
        setEmail("");
        if (event !== "PASSWORD_RECOVERY") setMode("login");
      }
      identity.current = uid;
      setPassword("");
      setSession(s);
      setCloudExists(null);
      setSnapshotRevision(null);
      if (event === "PASSWORD_RECOVERY") setMode("update");
    });
    return () => {
      active = false;
      authEpoch.current++;
      identity.current = null;
      data.subscription.unsubscribe();
    };
  }, []);
  const action = async (fn: (epoch: number) => Promise<void>) => {
    const epoch = authEpoch.current;
    setBusy(true);
    setMessage("");
    try {
      await fn(epoch);
    } catch {
      if (authEpoch.current !== epoch) return;
      setMessage(
        t(
          "Әрекет орындалмады. Қосылымды, кіру деректерін және аккаунт рұқсатын тексеріп, қайталаңыз.",
          "Действие не выполнено. Проверьте соединение, данные входа и права аккаунта; повторите попытку.",
          "Action failed. Check connection, sign-in details and account permissions, then retry.",
        ),
      );
    } finally {
      if (authEpoch.current === epoch) setBusy(false);
    }
  };
  if (!supabase)
    return (
      <div className="workspace workspace-narrow">
        <p className="eyebrow">
          {editorialText(interfaceLocale, "interface.19")}
        </p>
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
      <p className="eyebrow">
        {editorialText(interfaceLocale, "interface.19")}
      </p>
      <h1 className="editorial-title mt-3">{p(state.locale, "account")}</h1>
      {!session || mode === "update" ? (
        <form
          className="grid gap-5 mt-8 max-w-md"
          onSubmit={(e) => {
            e.preventDefault();
            action(async (epoch) => {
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
              if (authEpoch.current !== epoch) return;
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
              action(async (epoch) => {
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
              action(async (epoch) => {
                const { data, error } = await client
                  .from("learner_snapshots")
                  .select("payload,revision")
                  .eq("user_id", session.user.id)
                  .maybeSingle();
                if (
                  identity.current !== session.user.id ||
                  authEpoch.current !== epoch
                )
                  return;
                if (error) throw error;
                setCloudExists(!!data);
                setSnapshotRevision(
                  data && Number.isSafeInteger(data.revision)
                    ? data.revision
                    : data
                      ? null
                      : 0,
                );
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
                action(async (epoch) => {
                  const { error } = await client
                    .from("learner_snapshots")
                    .insert({ user_id: session.user.id, payload: state });
                  if (
                    identity.current !== session.user.id ||
                    authEpoch.current !== epoch
                  )
                    return;
                  if (error) throw error;
                  setCloudExists(true);
                  setSnapshotRevision(1);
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
                action(async (epoch) => {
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
                    .select("payload,revision")
                    .eq("user_id", session.user.id)
                    .single();
                  if (
                    identity.current !== session.user.id ||
                    authEpoch.current !== epoch
                  )
                    return;
                  if (error) throw error;
                  localStorage.setItem(
                    "til-before-cloud-restore",
                    JSON.stringify(state),
                  );
                  disableCloudSync?.();
                  patch(migrateState(data.payload, DEFAULT_STATE));
                  setSnapshotRevision(
                    Number.isSafeInteger(data.revision) ? data.revision : null,
                  );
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
          <section
            className="notice"
            aria-label={t(
              "Жеке бұлттық синхрондау",
              "Личная облачная синхронизация",
              "Personal cloud sync",
            )}
          >
            <p>
              {t(
                "Синхрондау осы кіру сеансында ғана, жеке келісіммен жұмыс істейді. Басқа тіркелгіге ауысқанда тоқтайды. Қайшылық болса, автоматты алмастыру болмайды. Бұл — расталған мектеп бағасы емес.",
                "Синхронизация работает только в этом сеансе после согласия, останавливается при смене аккаунта. При конфликте автоматической перезаписи нет. Это не подтверждённые школьные оценки.",
                "Sync is opt-in for this sign-in session and stops on account changes. Conflicts never silently overwrite another device. This is not verified school assessment data.",
              )}
            </p>
            <p role="status">
              {cloudSyncStatus === "pending"
                ? t(
                    "Сақтау күтілуде…",
                    "Сохранение ожидается…",
                    "Save pending…",
                  )
                : cloudSyncStatus === "saved"
                  ? t(
                      "Бұлтта сақталды.",
                      "Сохранено в облаке.",
                      "Saved to cloud.",
                    )
                  : cloudSyncStatus === "conflict"
                    ? t(
                        "Қайшылық: басқа құрылғыдағы нұсқа өзгерді. Алдымен синхрондауды тоқтатып, бұлттағы тарихты тексеріңіз. Қажет болса, бұлт көшірмесін қалпына келтіріңіз немесе осы құрылғы нұсқасын саналы түрде таңдаңыз.",
                        "Конфликт: другая версия изменилась. Остановите синхронизацию и проверьте облачную историю. Восстановите облачный снимок или явно выберите версию этого устройства.",
                        "Conflict: another device changed the snapshot. Stop sync and check cloud history. Restore the cloud copy or explicitly choose this device's version.",
                      )
                    : cloudSyncStatus === "error"
                      ? t(
                          "Сақталмады. Жергілікті деректер сақталған; қосылым оралғанда не келесі өзгерісте қайталанады.",
                          "Не сохранено. Локальные данные сохранены; повтор при восстановлении соединения или следующем изменении.",
                          "Not saved. Local data is retained; retry on reconnect or the next change.",
                        )
                      : t(
                          "Автоматты синхрондау өшірулі.",
                          "Автоматическая синхронизация выключена.",
                          "Automatic sync is off.",
                        )}
            </p>
            <button
              className="underline py-3"
              type="button"
              disabled={busy || snapshotRevision === null || !enableCloudSync}
              onClick={() => {
                if (
                  snapshotRevision !== null &&
                  window.confirm(
                    t(
                      "Осы құрылғыдағы жеке тарихты бұлтпен синхрондауға келісесіз бе? Бұл бұлттағы тексерілген нұсқаны осы құрылғы нұсқасымен алмастырады; жаңа қайшылық болса, сақтау тоқтайды.",
                      "Синхронизировать личную историю этого устройства? Это заменит проверенную облачную версию локальной; при новом конфликте сохранение остановится.",
                      "Sync this device's personal history? This replaces the inspected cloud version with this device's version; a new conflict will stop saving.",
                    ),
                  )
                )
                  enableCloudSync(snapshotRevision);
              }}
            >
              {t(
                "Осы құрылғы нұсқасын синхрондау",
                "Синхронизировать версию этого устройства",
                "Sync this device's version",
              )}
            </button>
            <button
              type="button"
              className="underline p-3"
              onClick={() => disableCloudSync?.()}
            >
              {t(
                "Синхрондауды тоқтату",
                "Остановить синхронизацию",
                "Stop sync",
              )}
            </button>
          </section>
          <button
            disabled={busy}
            className="underline text-left"
            onClick={() =>
              action(async (epoch) => {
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
              action(async (epoch) => {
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
                if (authEpoch.current !== epoch) return;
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
