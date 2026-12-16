"use client";
import Dialog from "./Dialog";
import React, { useState } from "react";
import {
  ArrowRight,
  Globe,
  Plane,
  Briefcase,
  GraduationCap,
  Heart,
  Languages,
  Sparkles,
  Play,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { t, type Locale } from "@/lib/i18n";
import { p } from "@/lib/product-i18n";
import { LESSONS } from "@/data/curriculum";
import { Barys, Logo, OrnamentDivider } from "./ui";
import LessonPlayer from "./LessonPlayer";

export default function Landing({
  onStart,
  onLogin,
  onEducation,
  onTeacher,
  onCulture,
}: {
  onStart: () => void;
  onLogin: () => void;
  onEducation: () => void;
  onTeacher: () => void;
  onCulture: () => void;
}) {
  const { state, patch } = useStore();
  const locale = state.locale;
  const [preview, setPreview] = useState(false);
  const [legal, setLegal] = useState<"privacy" | "terms" | null>(null);
  if (preview)
    return (
      <LessonPlayer
        preview
        sessionKey="preview"
        exercises={LESSONS[0].exercises.slice(0, 5)}
        title={locale === "ru" ? "Первое знакомство" : "First encounter"}
        onExit={() => setPreview(false)}
        onFinish={() => (
          <button className="btn-3d btn-Forest w-full py-4" onClick={onStart}>
            {t(locale, "continueCourse")}
          </button>
        )}
      />
    );
  return (
    <div className="landing-v2">
      <header className="landing-nav">
        <Logo />
        <nav className="hidden md:flex gap-8 text-sm">
          <a href="#directions">{p(locale, "choose")}</a>
          <a href="#method">{locale === "ru" ? "Метод" : "Method"}</a>
          <button onClick={onTeacher}>Teacher Studio</button>
        </nav>
        <div className="ml-auto flex gap-3 items-center">
          <label className="sr-only" htmlFor="lang">
            {t(locale, "interfaceLang")}
          </label>
          <select
            id="lang"
            className="bg-transparent p-2"
            value={locale}
            onChange={(e) => patch({ locale: e.target.value as Locale })}
          >
            <option value="ru">RU</option>
            <option value="kk">ҚАЗ</option>
            <option value="en">EN</option>
          </select>
          <button className="btn-3d btn-ghost3d px-4 py-2" onClick={onLogin}>
            {t(locale, "login")}
          </button>
        </div>
      </header>
      <section className="country-hero">
        <img
          src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/art/landscape.svg`}
          alt=""
          fetchPriority="high"
          className="hero-landscape"
        />
        <div className="hero-shade" />
        <div className="hero-copy">
          <p className="eyebrow !text-white/80">
            TIL — LANGUAGE / CULTURE / EDUCATION
          </p>
          <h1>{p(locale, "headline")}</h1>
          <p className="hero-intro">{p(locale, "intro")}</p>
          <div className="flex flex-wrap gap-3 mt-8">
            <a className="btn-3d btn-saffron px-6 py-4" href="#directions">
              {p(locale, "choose")}{" "}
              <ArrowRight className="inline ml-2 w-4 h-4" />
            </a>
            <button className="hero-preview" onClick={() => setPreview(true)}>
              <Play className="w-4 h-4" />
              {p(locale, "preview")}
            </button>
          </div>
        </div>
        <p className="hero-caption">
          ALATAU /{" "}
          {locale === "ru"
            ? "Авторская графическая композиция TIL"
            : "An original TIL landscape study"}
        </p>
      </section>
      <section className="landing-section" id="directions">
        <p className="eyebrow">01 / {p(locale, "choose")}</p>
        <div className="direction-grid mt-8">
          {(["explore", "education"] as const).map((key, i) => (
            <article key={key} className="direction">
              <p className="eyebrow">TIL {i === 0 ? "EXPLORE" : "EDUCATION"}</p>
              <h2 className="text-3xl font-semibold mt-4">{p(locale, key)}</h2>
              <p className="text-ink2 mt-4 leading-relaxed">
                {p(locale, i === 0 ? "exploreDesc" : "educationDesc")}
              </p>
              <button
                onClick={i === 0 ? onStart : onEducation}
                className="direction-link"
              >
                {t(locale, "startBtn")} <ArrowRight className="w-5 h-5" />
              </button>
            </article>
          ))}
        </div>
        <button onClick={onTeacher} className="studio-link">
          <span>
            <b>{p(locale, "teacher")} → Teacher Studio</b>
            <span className="block text-sm text-ink2 mt-2">
              {p(locale, "studioDesc")}
            </span>
          </span>
          <ArrowRight className="w-5 h-5 shrink-0" />
        </button>
      </section>
      <section className="method-section" id="method">
        <div className="landing-section">
          <p className="eyebrow">02 / TIL METHOD</p>
          <h2 className="editorial-title mt-4">{p(locale, "method")}</h2>
          <p className="max-w-2xl text-ink2 text-lg leading-relaxed mt-6">
            {p(locale, "methodDesc")}
          </p>
          <button
            className="btn-3d btn-Forest px-6 py-3 mt-8"
            onClick={() => setPreview(true)}
          >
            {p(locale, "preview")} →
          </button>
        </div>
      </section>
      <section className="landing-section flex flex-col sm:flex-row gap-6 items-start">
        <Barys className="w-20 h-20 shrink-0" />
        <div>
          <p className="eyebrow">BARYS / TIL</p>
          <h2 className="text-2xl font-semibold mt-3">
            {p(locale, "culture")}
          </h2>
          <p className="text-ink2 mt-3 max-w-2xl">
            {locale === "ru"
              ? "Городские разговоры Алматы, гостеприимство и новые знакомства. Язык — часть повседневной культуры, а не набор слов в учебнике."
              : locale === "kk"
                ? "Алматыдағы әңгімелер, қонақжайлық және жаңа таныстықтар. Тіл — күнделікті мәдениеттің бір бөлігі."
                : "Almaty conversations, hospitality and new encounters. Language is part of everyday culture, not just a list of words."}
          </p>
          <button
            className="direction-link"
            onClick={onCulture}
            aria-label={p(locale, "culture")}
          >
            {t(locale, "stories")} <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
      <OrnamentDivider />
      <footer className="landing-section !py-8 flex flex-wrap items-center gap-5">
        <Logo />
        <span className="text-sm text-ink2">{t(locale, "footerTag")}</span>
        <div className="flex gap-5 ml-auto text-sm">
          <button onClick={() => setLegal("privacy")}>
            {p(locale, "privacy")}
          </button>
          <button onClick={() => setLegal("terms")}>
            {p(locale, "terms")}
          </button>
        </div>
      </footer>
      {legal && (
        <Dialog
          label={p(locale, legal)}
          onClose={() => setLegal(null)}
          className="modal-backdrop"
        >
          <div className="card p-6 max-w-lg w-full">
            <h2 className="text-2xl">{p(locale, legal)}</h2>
            <p className="mt-5 leading-relaxed">
              {legal === "privacy"
                ? locale === "ru"
                  ? "В локальном режиме история хранится в вашем браузере. TIL не запрашивает данные школы и не использует аналитику третьих сторон. Удалить локальные данные можно в настройках. При подключении облака действуют дополнительные условия оператора сервиса; до школьного внедрения необходима правовая проверка и согласия."
                  : "In local mode, learning history stays in your browser. No school identifiers or third-party analytics are requested. Delete local data in Settings. Cloud deployment requires an operator privacy policy, legal review and appropriate consent before school use."
                : locale === "ru"
                  ? "Материалы — учебные черновики, требующие методической проверки. Это не аккредитованная школьная программа. Авторская графика TIL не является фотографией. Полные тексты учебников не публикуются."
                  : "Materials are educational drafts pending expert review, not an accredited school curriculum. TIL artwork is an original illustration, not a photograph. Full copyrighted textbooks are not distributed."}
            </p>
            <button
              autoFocus
              className="btn-3d btn-Forest mt-6 px-5 py-3"
              onClick={() => setLegal(null)}
            >
              {p(locale, "back")}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

const GOALS = [
  { id: "visit", icon: Plane },
  { id: "move", icon: Briefcase },
  { id: "study", icon: GraduationCap },
  { id: "family", icon: Heart },
  { id: "love", icon: Languages },
  { id: "other", icon: Sparkles },
] as const;
export function Onboarding({ onDone }: { onDone: () => void }) {
  const { state, patch } = useStore();
  const locale = state.locale;
  const tr = (k: Parameters<typeof t>[1]) => t(locale, k);
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState("");
  const [level, setLevel] = useState("new");
  const [mins, setMins] = useState(10);

  const finish = () => {
    patch({ onboarded: true, goal, level, dailyGoalMin: mins });
    onDone();
  };

  return (
    <div className="min-h-dvh paper-ruled flex flex-col">
      <header className="max-w-2xl w-full mx-auto px-5 pt-6 flex items-center gap-4">
        <Logo size="sm" />
        <div className="progress-chunky flex-1">
          <div style={{ width: `${((step + 1) / 3) * 100}%` }} />
        </div>
        <label className="flex items-center gap-1.5 text-sm font-bold text-ink2 shrink-0">
          <Globe className="w-4 h-4" />
          <select
            value={locale}
            onChange={(e) => patch({ locale: e.target.value as Locale })}
            className="bg-transparent font-bold cursor-pointer"
            aria-label="Interface language"
          >
            <option value="en">EN</option>
            <option value="ru">RU</option>
          </select>
        </label>
      </header>
      <main className="flex-1 max-w-2xl w-full mx-auto px-5 pt-10 pb-16">
        <div className="flex items-end gap-4">
          <Barys className="w-20 h-20 shrink-0" />
          <div className="card px-5 py-4 rounded-bl-md">
            <p className="font-extrabold text-lg">
              {step === 0
                ? tr("obWelcome")
                : step === 1
                  ? tr("obLevel")
                  : tr("obGoal")}
            </p>
            {step === 0 && <p className="text-ink2">{tr("obSub")}</p>}
          </div>
        </div>

        {step === 0 && (
          <>
            <h2 className="text-2xl font-black mt-10">{tr("obWhy")}</h2>
            <div
              className="flex flex-col gap-3 mt-5"
              role="radiogroup"
              aria-label={tr("obWhy")}
            >
              {GOALS.map((g) => (
                <button
                  key={g.id}
                  role="radio"
                  aria-checked={goal === g.id}
                  onClick={() => setGoal(g.id)}
                  className={`answer-card p-4 flex items-center gap-4 font-bold text-left ${goal === g.id ? "selected" : ""}`}
                >
                  <span className="w-11 h-11 rounded-xl bg-jadesoft grid place-items-center text-Forest shrink-0">
                    <g.icon className="w-6 h-6" />
                  </span>
                  {tr(`goal_${g.id}` as Parameters<typeof t>[1])}
                </button>
              ))}
            </div>
            <button
              disabled={!goal}
              onClick={() => setStep(1)}
              className="btn-3d btn-Forest w-full py-4 mt-8"
            >
              {tr("continueX")}
            </button>
          </>
        )}
        {step === 1 && (
          <>
            <div
              className="flex flex-col gap-3 mt-10"
              role="radiogroup"
              aria-label={tr("obLevel")}
            >
              {(["new", "few", "basic"] as const).map((l) => (
                <button
                  key={l}
                  role="radio"
                  aria-checked={level === l}
                  onClick={() => setLevel(l)}
                  className={`answer-card p-5 font-bold text-left text-lg ${level === l ? "selected" : ""}`}
                >
                  {tr(`lvl_${l}` as Parameters<typeof t>[1])}
                </button>
              ))}
            </div>
            <p className="text-sm text-ink3 font-medium mt-4">
              {locale === "ru"
                ? "Начните с любой знакомой темы или последовательно изучайте модули."
                : "Start with a familiar topic or follow the modules in order."}
            </p>
            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setStep(0)}
                className="btn-3d btn-ghost3d px-6 py-4"
              >
                {tr("obBack")}
              </button>
              <button
                onClick={() => setStep(2)}
                className="btn-3d btn-Forest flex-1 py-4"
              >
                {tr("continueX")}
              </button>
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <div
              className="grid grid-cols-3 gap-3 mt-10"
              role="radiogroup"
              aria-label={tr("obGoal")}
            >
              {[5, 10, 15].map((m) => (
                <button
                  key={m}
                  role="radio"
                  aria-checked={mins === m}
                  onClick={() => setMins(m)}
                  className={`answer-card p-5 text-center ${mins === m ? "selected" : ""}`}
                >
                  <span className="kz block text-3xl font-black">{m}</span>
                  <span className="block text-sm font-bold opacity-70 mt-1">
                    {tr("perDay")}
                  </span>
                </button>
              ))}
            </div>
            <p className="text-sm text-ink3 font-medium mt-4">
              {locale === "ru"
                ? "Это ориентир, а не обязательство. Меняется в настройках в любой момент."
                : "A gentle target, not an obligation. Change it anytime in Settings."}
            </p>
            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setStep(1)}
                className="btn-3d btn-ghost3d px-6 py-4"
              >
                {tr("obBack")}
              </button>
              <button
                onClick={finish}
                className="btn-3d btn-Forest flex-1 py-4"
              >
                {tr("obStart")}
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
