import type { AppState } from "@/lib/store";
import { attemptSchema } from "./events";

/** Non-destructive migration. Caller keeps the original v1 key as a backup.
 * Legacy aggregate accuracy is NOT recast as trustworthy first-attempt data. */
export function migrateState(raw: unknown, defaults: AppState): AppState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return defaults;
  const old = raw as Partial<AppState>;
  const vocab = Object.fromEntries(
    Object.entries(old.vocab ?? {}).filter(
      ([, v]) => v && Number.isFinite(v.due) && Number.isFinite(v.box),
    ),
  );
  const notebook =
    old.notebook && typeof old.notebook === "object"
      ? old.notebook
      : Object.fromEntries(
          Object.keys(vocab).map((id) => [
            id,
            {
              savedAt: vocab[id].firstSeen,
              source: "legacy-v1",
              difficult: false,
            },
          ]),
        );
  return {
    ...defaults,
    ...old,
    version: 2,
    locale: ["en", "ru", "kk"].includes(old.locale ?? "")
      ? old.locale!
      : defaults.locale,
    vocab,
    notebook,
    events: Array.isArray(old.events)
      ? old.events.filter((e) => attemptSchema.safeParse(e).success)
      : [],
    completedLessons:
      old.completedLessons && typeof old.completedLessons === "object"
        ? old.completedLessons
        : {},
    autoAddWords:
      typeof old.autoAddWords === "boolean" ? old.autoAddWords : true,
    translationMode: ["always", "hidden", "request"].includes(
      old.translationMode ?? "",
    )
      ? old.translationMode!
      : "always",
  };
}
