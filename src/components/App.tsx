"use client";
import { editorialText } from "@/lib/editorial-i18n";
import React, { Suspense, lazy, useEffect, useState } from "react";
import {
  Home,
  NotebookText,
  BookOpen,
  Ear,
  MessagesSquare,
  ChartNoAxesColumn,
  Settings,
  RotateCcw,
  Globe,
  GraduationCap,
  PanelTop,
  UserRound,
} from "lucide-react";
import { StoreProvider, useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { p } from "@/lib/product-i18n";
import { LESSONS, lessonById, type Story } from "@/data/curriculum";
import Landing, { Onboarding } from "./Landing";
import LearnHome from "./LearnHome";
import LessonPlayer from "./LessonPlayer";
import {
  PracticeScreen,
  VocabScreen,
  GrammarScreen,
  SoundsScreen,
  StoriesScreen,
  StoryPlayer,
  ProgressScreen,
  SettingsScreen,
} from "./Screens";
import { Logo } from "./ui";
import {
  createPracticeSession,
  type PracticeSession,
} from "@/modules/practice/session";
const Account = lazy(() => import("@/modules/auth/Account"));
const School = lazy(() => import("@/modules/education/School"));
const Studio = lazy(() => import("@/modules/teacher/Studio"));
const Live = lazy(() => import("@/modules/teacher/Live"));
const Culture = lazy(() => import("@/modules/education/Culture"));
type View =
  | "learn"
  | "practice"
  | "words"
  | "grammar"
  | "sounds"
  | "stories"
  | "progress"
  | "settings"
  | "account"
  | "school"
  | "studio"
  | "culture"
  | "live";
function Shell() {
  const interfaceLocale = useStore().state.locale;

  const { state, ready, completeLesson, storageError } = useStore();
  const [screen, setScreen] = useState<"landing" | "onboarding" | "app">(
    "landing",
  );
  const [view, setView] = useState<View>("learn");
  const [activeLesson, setActiveLesson] = useState<string | null>(null);
  const [review, setReview] = useState<PracticeSession | null>(null);
  const [story, setStory] = useState<Story | null>(null);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    try {
      const saved = JSON.parse(
        sessionStorage.getItem("til-active-v2") ?? "null",
      );
      if (saved?.lesson && lessonById[saved.lesson]) {
        setActiveLesson(saved.lesson);
        if (saved.lesson.startsWith("culture-")) setView("culture");
        setScreen("app");
      } else if (saved?.review?.exercises?.length) {
        setReview(saved.review);
        setScreen("app");
      }
    } catch {}
    if (
      /^[a-fA-F0-9]{8}$/.test(
        new URLSearchParams(window.location.search).get("room") ?? "",
      )
    ) {
      setActiveLesson(null);
      setReview(null);
      setScreen("app");
      setView("live");
    }
    if (
      window.location.search.includes("code=") ||
      window.location.hash.includes("access_token") ||
      window.location.hash.includes("type=recovery")
    ) {
      setScreen("app");
      setView("account");
    }
  }, []);
  const startLesson = (id: string) => {
    setActiveLesson(id);
    setReview(null);
    try {
      sessionStorage.setItem("til-active-v2", JSON.stringify({ lesson: id }));
    } catch {}
  };
  const exit = () => {
    setActiveLesson(null);
    setReview(null);
    try {
      sessionStorage.removeItem("til-active-v2");
    } catch {}
  };
  const open = (v: View) => {
    setView(v);
    setScreen("app");
    setNotice("");
  };
  const startReview = () => {
    const snapshot = createPracticeSession(state);
    if (!snapshot) {
      setNotice(p(state.locale, "noPractice"));
      return;
    }
    setReview(snapshot);
    try {
      sessionStorage.setItem(
        "til-active-v2",
        JSON.stringify({ review: snapshot }),
      );
    } catch {}
  };
  const tr = (key: Parameters<typeof t>[1]) => t(state.locale, key);
  if (!ready)
    return (
      <div className="min-h-dvh grid place-items-center" role="status">
        TIL…
      </div>
    );
  if (screen === "landing")
    return (
      <Landing
        onStart={() =>
          state.onboarded ? open("learn") : setScreen("onboarding")
        }
        onLogin={() => open("account")}
        onEducation={() => open("school")}
        onTeacher={() => open("studio")}
        onCulture={() => open("culture")}
      />
    );
  if (screen === "onboarding")
    return <Onboarding onDone={() => open("learn")} />;
  if (activeLesson) {
    const lesson = lessonById[activeLesson];
    return (
      <LessonPlayer
        key={lesson.id}
        sessionKey={`lesson-${lesson.id}`}
        exercises={lesson.exercises}
        title={
          state.locale === "kk"
            ? (lesson.titleKk ?? lesson.titleEn)
            : state.locale === "ru"
              ? lesson.titleRu
              : lesson.titleEn
        }
        onExit={exit}
        onFinish={(result) => {
          completeLesson(lesson.id, 0, result.accuracy);
          try {
            sessionStorage.removeItem("til-active-v2");
          } catch {}
          const currentIndex = LESSONS.findIndex((l) => l.id === lesson.id);
          const next =
            currentIndex >= 0 ? LESSONS[currentIndex + 1] : undefined;
          return (
            <div className="flex flex-col gap-3">
              {next && (
                <button
                  className="btn-3d btn-Forest py-4"
                  onClick={() => startLesson(next.id)}
                >
                  {tr("nextLesson")} →
                </button>
              )}
              <button className="btn-3d btn-ghost3d py-4" onClick={exit}>
                {lesson.id.startsWith("culture-")
                  ? p(state.locale, "culture")
                  : tr("backToLearn")}
              </button>
            </div>
          );
        }}
      />
    );
  }
  if (review)
    return (
      <LessonPlayer
        key={review.id}
        sessionKey={review.id}
        exercises={review.exercises}
        title={`${tr("reviewTitle")} · ${p(state.locale, review.reason)}`}
        onExit={exit}
        onFinish={() => {
          try {
            sessionStorage.removeItem("til-active-v2");
          } catch {}
          return (
            <button className="btn-3d btn-Forest py-4 w-full" onClick={exit}>
              {tr("backToLearn")}
            </button>
          );
        }}
      />
    );
  if (story) return <StoryPlayer story={story} onExit={() => setStory(null)} />;
  const nav = [
    { id: "learn", label: tr("learn"), icon: Home },
    { id: "practice", label: tr("practice"), icon: RotateCcw },
    { id: "words", label: tr("words"), icon: NotebookText },
    { id: "grammar", label: tr("grammar"), icon: BookOpen },
    { id: "sounds", label: tr("sounds"), icon: Ear },
    { id: "stories", label: tr("stories"), icon: MessagesSquare },
    { id: "culture", label: p(state.locale, "culture"), icon: Globe },
    { id: "progress", label: tr("progress"), icon: ChartNoAxesColumn },
    { id: "school", label: p(state.locale, "schoolNav"), icon: GraduationCap },
    { id: "studio", label: p(state.locale, "studioNav"), icon: PanelTop },
    {
      id: "live",
      label: p(state.locale, "liveNav"),
      icon: PanelTop,
    },
    { id: "account", label: p(state.locale, "account"), icon: UserRound },
    { id: "settings", label: tr("settings"), icon: Settings },
  ] as const;
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <button
          className="text-left"
          onClick={() => setScreen("landing")}
          aria-label={editorialText(interfaceLocale, "interface.0")}
        >
          <Logo size="lg" />
        </button>
        <nav aria-label="TIL">
          {nav.map((n) => (
            <button
              key={n.id}
              className="nav-link"
              aria-current={view === n.id ? "page" : undefined}
              onClick={() => open(n.id)}
            >
              <n.icon className="w-[18px] h-[18px] shrink-0" />
              {n.label}
            </button>
          ))}
        </nav>
        <p className="text-xs text-ink2 mt-auto pt-8">
          {state.name || p(state.locale, "guest")}
          <br />
          {p(state.locale, "local")}
        </p>
      </aside>
      <div className="min-w-0">
        <header className="app-topbar">
          <button
            onClick={() => setScreen("landing")}
            className="md:hidden"
            aria-label={editorialText(interfaceLocale, "interface.0")}
          >
            <Logo />
          </button>
          <p className="eyebrow">
            {view === "school"
              ? p(state.locale, "schoolNav")
              : view === "studio"
                ? p(state.locale, "studioNav")
                : p(state.locale, "culture")}
          </p>
          <button className="text-sm text-ink2" onClick={() => open("account")}>
            {p(state.locale, "account")}
          </button>
          <select
            aria-label={p(state.locale, "navigation")}
            className="mobile-destinations"
            value={view}
            onChange={(e) => open(e.target.value as View)}
          >
            {nav.map((n) => (
              <option value={n.id} key={n.id}>
                {n.label}
              </option>
            ))}
          </select>
        </header>
        <main id="main-content">
          <Suspense
            fallback={
              <p className="workspace" role="status">
                TIL…
              </p>
            }
          >
            {state.locale === "kk" && (
              <p className="notice m-5">
                Қазақша интерфейс — редакциялық нұсқа. Тәуелсіз тілдік тексеру
                күтілуде.
              </p>
            )}
            {storageError && (
              <p role="alert" className="notice m-5">
                {state.locale === "kk"
                  ? "Браузердегі деректерді оқу не сақтау мүмкін болмады. Оқу қатесінде бастапқы деректер қайта жазылмайды. Жаңа жұмысыңызды жаппас бұрын көшіріп алыңыз; қажет болса баптауларда деректерді саналы түрде тазалаңыз."
                  : state.locale === "ru"
                    ? "Не удалось прочитать или сохранить данные браузера. При ошибке чтения исходные данные не перезаписываются. Скопируйте новую работу перед закрытием; при необходимости явно сбросьте данные в настройках."
                    : "Could not read or save browser data. A read error never overwrites the original. Copy new work before closing; explicitly reset in Settings only if needed."}
              </p>
            )}
            {notice && (
              <p role="status" className="notice m-5">
                {notice}
              </p>
            )}
            {view === "learn" && (
              <LearnHome onStartLesson={startLesson} onReview={startReview} />
            )}
            {view === "practice" && (
              <PracticeScreen
                onReview={startReview}
                goSounds={() => open("sounds")}
                goStories={() => open("stories")}
              />
            )}
            {view === "words" && <VocabScreen />}
            {view === "grammar" && <GrammarScreen />}
            {view === "sounds" && <SoundsScreen />}
            {view === "stories" && <StoriesScreen onOpen={setStory} />}
            {view === "progress" && <ProgressScreen />}
            {view === "settings" && (
              <SettingsScreen onBackToLanding={() => setScreen("landing")} />
            )}
            {view === "account" && <Account />}
            {view === "school" && <School />}
            {view === "studio" && <Studio />}
            {view === "culture" && <Culture onStartLesson={startLesson} />}
            {view === "live" && (
              <div className="workspace">
                <Live />
              </div>
            )}
          </Suspense>
        </main>
      </div>
    </div>
  );
}
export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
