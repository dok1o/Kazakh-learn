"use client";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { supabase } from "@/modules/auth/client";
import type { Locale } from "./i18n";
import { gradeVocab, newVocabState, type VocabState } from "./core";
import { appendAttempt, type AttemptEvent } from "@/modules/assessment/events";
import { migrateState } from "@/modules/assessment/migration";
import { LESSONS } from "@/data/curriculum";

export interface AppState {
  version: 2;
  events: AttemptEvent[];
  translationMode: "always" | "hidden" | "request";
  autoAddWords: boolean;
  notebook: Record<
    string,
    { savedAt: number; source: string; difficult: boolean }
  >;
  onboarded: boolean;
  name: string;
  goal: string;
  level: string;
  dailyGoalMin: number;
  locale: Locale;
  theme: "light" | "dark";
  showTranslit: boolean;
  reduceMotion: boolean;
  xp: number; // deprecated v1 backup field, no longer earned
  hearts: number; // deprecated v1 backup field, never read by UI or modified
  completedLessons: Record<
    string,
    { xp: number; accuracy: number | null; at: number }
  >;
  vocab: Record<string, VocabState>;
  activity: Record<string, number>; // date -> xp earned
  storiesDone: string[];
  totalCorrect: number;
  totalAnswered: number;
  listeningCorrect: number;
}

export const DEFAULT_STATE: AppState = {
  version: 2,
  events: [],
  translationMode: "always",
  autoAddWords: true,
  notebook: {},
  onboarded: false,
  name: "",
  goal: "",
  level: "new",
  dailyGoalMin: 10,
  locale: "en",
  theme: "light",
  showTranslit: true,
  reduceMotion: false,
  xp: 0,
  hearts: 5,
  completedLessons: {},
  vocab: {},
  activity: {},
  storiesDone: [],
  totalCorrect: 0,
  totalAnswered: 0,
  listeningCorrect: 0,
};

const KEY = "til-state-v2";

export type CloudSyncStatus =
  "off" | "pending" | "saved" | "conflict" | "error";
interface Store {
  storageError: boolean;
  cloudSyncStatus: CloudSyncStatus;
  enableCloudSync: (revision: number) => void;
  disableCloudSync: () => void;
  state: AppState;
  ready: boolean;
  patch: (p: Partial<AppState>) => void;
  recordEvent: (event: AttemptEvent) => void;
  introduceVocab: (ids: string[]) => void;
  completeLesson: (
    lessonId: string,
    xpEarned: number,
    accuracy: number | null,
  ) => void;
  toggleSaved: (id: string) => void;
  completeStory: (id: string, xp: number) => void;
  resetAll: () => void;
  dueVocabIds: string[];
  nextLessonId: string | null;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);
  const readFailed = useRef(false);
  const [storageError, setStorageError] = useState(false);
  const [cloudSyncStatus, setCloudSyncStatus] =
    useState<CloudSyncStatus>("off");
  const sync = useRef({
    uid: null as string | null,
    epoch: 0,
    enabled: false,
    revision: 0,
    inflight: false,
    last: "",
  });
  const currentState = useRef(state);
  currentState.current = state;
  const syncTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const saveCloud = useRef<() => Promise<void>>(async () => {});
  const disableCloudSync = useCallback(() => {
    sync.current.epoch++;
    sync.current.enabled = false;
    sync.current.inflight = false;
    clearTimeout(syncTimer.current);
    setCloudSyncStatus("off");
  }, []);
  const enableCloudSync = useCallback((revision: number) => {
    if (
      readFailed.current ||
      !supabase ||
      !sync.current.uid ||
      !Number.isSafeInteger(revision) ||
      revision < 0
    )
      return;
    sync.current.epoch++;
    sync.current.revision = revision;
    sync.current.last = "";
    sync.current.enabled = true;
    sync.current.inflight = false;
    setCloudSyncStatus("pending");
    clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => void saveCloud.current(), 500);
  }, []);
  saveCloud.current = async () => {
    const context = sync.current;
    if (!supabase || !context.enabled || !context.uid || context.inflight)
      return;
    const epoch = context.epoch;
    const payload = currentState.current;
    const serialized = JSON.stringify(payload);
    if (serialized === context.last) return;
    context.inflight = true;
    setCloudSyncStatus("pending");
    try {
      const { data, error } = await supabase.rpc("sync_learner_snapshot", {
        p_expected: context.revision,
        p_payload: payload,
      });
      if (epoch !== context.epoch) return;
      if (error) throw error;
      if (data?.status === "conflict") {
        context.enabled = false;
        setCloudSyncStatus("conflict");
        return;
      }
      if (
        data?.status !== "saved" ||
        !Number.isSafeInteger(data.revision) ||
        data.revision < 1
      )
        throw Error("Invalid sync response");
      context.revision = data.revision;
      context.last = serialized;
      setCloudSyncStatus("saved");
    } catch {
      if (epoch === context.epoch) setCloudSyncStatus("error");
    } finally {
      if (epoch === context.epoch) {
        context.inflight = false;
        if (
          context.enabled &&
          serialized !== JSON.stringify(currentState.current)
        ) {
          clearTimeout(syncTimer.current);
          syncTimer.current = setTimeout(() => void saveCloud.current(), 500);
        }
      }
    }
  };
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const uid = session?.user.id ?? null;
      if (sync.current.uid !== uid) {
        disableCloudSync();
        sync.current.uid = uid;
      }
    });
    const online = () => {
      if (sync.current.enabled) void saveCloud.current();
    };
    window.addEventListener("online", online);
    return () => {
      sync.current.epoch++;
      sync.current.enabled = false;
      clearTimeout(syncTimer.current);
      data.subscription.unsubscribe();
      window.removeEventListener("online", online);
    };
  }, [disableCloudSync]);
  useEffect(() => {
    if (!ready || !sync.current.enabled) return;
    clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => void saveCloud.current(), 500);
    return () => clearTimeout(syncTimer.current);
  }, [state, ready]);

  useEffect(() => {
    try {
      const raw =
        localStorage.getItem(KEY) ?? localStorage.getItem("til-state-v1");
      if (raw) {
        const parsed = migrateState(JSON.parse(raw), DEFAULT_STATE);
        setState(parsed);
      }
    } catch {
      readFailed.current = true;
      setStorageError(true);
    }
    loaded.current = true;
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      if (!readFailed.current) {
        localStorage.setItem(KEY, JSON.stringify(state));
        setStorageError(false);
      }
    } catch {
      setStorageError(true);
    }
    document.documentElement.dataset.theme = state.theme;
    document.documentElement.lang = state.locale;
    document.documentElement.dataset.motion = state.reduceMotion
      ? "reduce"
      : "auto";
  }, [state, ready]);

  const patch = useCallback(
    (p: Partial<AppState>) => setState((s) => ({ ...s, ...p })),
    [],
  );

  const recordEvent = useCallback((event: AttemptEvent) => {
    setState((s) => {
      const events = appendAttempt(s.events, event);
      if (events === s.events) return s;
      if (event.outcome === "skipped") return { ...s, events };
      const graded =
        event.outcome === "correct" || event.outcome === "incorrect";
      const vocab = { ...s.vocab };
      for (const id of event.vocab) {
        const current = vocab[id] ?? newVocabState(event.at);
        vocab[id] = graded
          ? gradeVocab(current, event.outcome === "correct", event.at)
          : current;
      }
      const notebook = { ...s.notebook };
      if (s.autoAddWords)
        for (const id of event.vocab)
          if (!notebook[id])
            notebook[id] = {
              savedAt: event.at,
              source: event.exerciseId,
              difficult: false,
            };
      return { ...s, events, vocab, notebook };
    });
  }, []);

  const introduceVocab = useCallback((ids: string[]) => {
    setState((s) => {
      const vocab = { ...s.vocab };
      const now = Date.now();
      for (const id of ids) if (!vocab[id]) vocab[id] = newVocabState(now);
      return {
        ...s,
        vocab,
        notebook: s.autoAddWords
          ? {
              ...s.notebook,
              ...Object.fromEntries(
                ids
                  .filter((id) => !s.notebook[id])
                  .map((id) => [
                    id,
                    { savedAt: now, source: "lesson", difficult: false },
                  ]),
              ),
            }
          : s.notebook,
      };
    });
  }, []);

  // Legacy signatures retained for saved v1 data; no points or lives are awarded.
  const completeLesson = useCallback(
    (lessonId: string, _unused: number, accuracy: number | null) => {
      setState((s) => ({
        ...s,
        completedLessons: {
          ...s.completedLessons,
          [lessonId]: { xp: 0, accuracy, at: Date.now() },
        },
      }));
    },
    [],
  );
  const toggleSaved = useCallback((id: string) => {
    setState((s) => {
      const notebook = { ...s.notebook };
      if (notebook[id]) delete notebook[id];
      else
        notebook[id] = {
          savedAt: Date.now(),
          source: "manual",
          difficult: false,
        };
      return { ...s, notebook };
    });
  }, []);
  const completeStory = useCallback((id: string, _unused: number) => {
    setState((s) =>
      s.storiesDone.includes(id)
        ? s
        : { ...s, storiesDone: [...s.storiesDone, id] },
    );
  }, []);

  const resetAll = useCallback(() => {
    readFailed.current = false;
    setState((s) => ({
      ...DEFAULT_STATE,
      locale: s.locale,
      theme: s.theme,
      onboarded: s.onboarded,
    }));
  }, []);

  const dueVocabIds = useMemo(() => {
    const now = Date.now();
    return Object.entries(state.vocab)
      .filter(([, v]) => v.seen > 0 && v.due <= now)
      .map(([id]) => id);
  }, [state.vocab]);

  const nextLessonId = useMemo(() => {
    return LESSONS.find((l) => !state.completedLessons[l.id])?.id ?? null;
  }, [state.completedLessons]);

  const value: Store = {
    storageError,
    cloudSyncStatus,
    enableCloudSync,
    disableCloudSync,
    state,
    ready,
    patch,
    recordEvent,
    introduceVocab,
    completeLesson,
    toggleSaved,
    completeStory,
    resetAll,
    dueVocabIds,
    nextLessonId,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore outside provider");
  return ctx;
}
