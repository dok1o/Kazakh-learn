"use client";
import { editorialText } from "@/lib/editorial-i18n";
import { useEffect, useState } from "react";
import { z } from "zod";
import { useStore } from "@/lib/store";
import { culturalModules, type Text3 } from "@/data/cultural-modules";
import { AudioButton, KzWord } from "@/components/ui";
import { vocabById } from "@/data/curriculum";
const savedSchema = z.object({
  selected: z.string().default("arrival"),
  notes: z.record(z.string(), z.string().max(15000)).default({}),
});
const key = "til-cultural-notes-v1";
export default function Culture({
  onStartLesson,
}: {
  onStartLesson: (id: string) => void;
}) {
  const interfaceLocale = useStore().state.locale;

  const { state, patch, toggleSaved } = useStore();
  const [saved, setSaved] = useState(() => savedSchema.parse({})),
    [ready, setReady] = useState(false),
    [error, setError] = useState("");
  const [revealed, setRevealed] = useState(false);
  const text = (v: Text3) => v[state.locale];
  const ui = (kk: string, ru: string, en: string) => text({ kk, ru, en });
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setSaved(savedSchema.parse(JSON.parse(raw)));
    } catch {
      setError(
        "Сақталған жазба танылмады / Сохранение не распознано / Saved notes could not be read",
      );
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready || error) return;
    try {
      localStorage.setItem(key, JSON.stringify(saved));
    } catch {
      setError(
        "Жазба сақталмады; көшіріп алыңыз / Не удалось сохранить; скопируйте работу / Could not save; copy your notes",
      );
    }
  }, [saved, ready, error]);
  const exportWriting = () => {
    const rows = culturalModules
      .map((m) => `## ${text(m.title)}\n${saved.notes[m.id] ?? ""}`)
      .join("\n\n");
    const blob = new Blob(
      [
        `TIL · ${ui("Жеке жазылым", "Личная письменная работа", "Personal writing")}\n${ui("Адам тексеруі қажет", "Требуется проверка человеком", "Human review required")}\n\n${rows}`,
      ],
      { type: "text/plain;charset=utf-8" },
    );
    const url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = "til-cultural-writing.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const item =
    culturalModules.find((m) => m.id === saved.selected) ?? culturalModules[0];
  const translated =
    state.translationMode === "always" ||
    (state.translationMode === "request" && revealed);
  return (
    <div
      className="workspace"
      aria-label={editorialText(interfaceLocale, "interface.22")}
    >
      <header className="border-b border-line pb-8">
        <p className="eyebrow">
          TIL EXPLORE ·{" "}
          {ui(
            "Қазақстанды тілі арқылы таны",
            "Казахстан через его язык",
            "Kazakhstan through its language",
          )}
        </p>
        <h1 className="editorial-title mt-4">
          {ui(
            "Сөзден — кездесуге.",
            "От слова — к встрече.",
            "From a word to an encounter.",
          )}
        </h1>
        <p className="text-ink2 mt-4 max-w-prose">
          {ui(
            "Он екі авторлық сапар: танысу, қала, дастарқан, өнер және ортақ табиғат. Кез келгенінен бастаңыз. Оқиғалар ойдан шығарылған; мәдени және тілдік тәуелсіз тексеру күтілуде.",
            "Двенадцать авторских путешествий: знакомства, города, дастархан, искусство и общая природа. Начните с любого. Истории вымышлены; независимая культурная и языковая проверка ожидается.",
            "Twelve original journeys through encounters, cities, shared tables, art and nature. Start anywhere. Stories are fictional and await independent cultural and language review.",
          )}
        </p>
      </header>
      <nav
        className="grid sm:grid-cols-2 gap-x-8 mt-6"
        aria-label={ui(
          "Мәдени сапарлар",
          "Культурные путешествия",
          "Cultural journeys",
        )}
      >
        {culturalModules.map((m, i) => (
          <button
            type="button"
            className="text-left border-b border-line py-4 min-h-12 flex gap-4 items-baseline"
            key={m.id}
            aria-pressed={m.id === item.id}
            onClick={() => {
              setSaved((s) => ({ ...s, selected: m.id }));
              setRevealed(false);
            }}
          >
            <span className="text-ink3 tabular-nums">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className={m.id === item.id ? "font-bold text-Forest" : ""}>
              {text(m.title)}
            </span>
          </button>
        ))}
      </nav>
      <article
        className="mt-10"
        aria-label={ui("Мәдени модуль", "Культурный модуль", "Cultural module")}
      >
        <p className="eyebrow">
          {item.place} ·{" "}
          {ui("Тексеру күтілуде", "Ожидает проверки", "Pending review")}
        </p>
        <h2 className="text-3xl sm:text-4xl font-semibold mt-3">
          {text(item.title)}
        </h2>
        <p className="mt-4 max-w-prose text-ink2">{text(item.goal)}</p>
        <div className="flex flex-wrap items-center gap-4 mt-5 border-y border-line py-3">
          <label className="flex gap-2 items-center">
            <input
              type="checkbox"
              checked={state.translationMode === "always"}
              onChange={(e) =>
                patch({
                  translationMode: e.target.checked ? "always" : "hidden",
                })
              }
            />
            {ui("Аударманы көрсету", "Показывать перевод", "Show translation")}
          </label>
          <label className="flex gap-2 items-center">
            <input
              type="checkbox"
              checked={state.showTranslit}
              onChange={(e) => patch({ showTranslit: e.target.checked })}
            />
            {ui("Транслитерация", "Транслитерация", "Transliteration")}
          </label>
          {state.translationMode === "request" && (
            <button
              type="button"
              className="underline p-3"
              onClick={() => setRevealed((v) => !v)}
            >
              {ui("Аударманы ашу", "Открыть перевод", "Reveal translation")}
            </button>
          )}
        </div>
        <section className="mt-7 max-w-prose">
          <h3 className="font-bold">{ui("Оқылым", "Чтение", "Reading")}</h3>
          <p className="kz text-lg leading-loose mt-4">{item.story.kk}</p>
          {translated && state.locale !== "kk" && (
            <p className="text-ink2 mt-4 leading-relaxed">{text(item.story)}</p>
          )}
        </section>
        <section className="mt-8">
          <h3 className="font-bold">{ui("Сөздік", "Лексика", "Vocabulary")}</h3>
          <dl>
            {item.words.map((word) => (
              <div
                className="border-b border-line py-4 flex flex-wrap items-start gap-4"
                key={word.id}
              >
                <dt className="min-w-32">
                  <KzWord vocab={vocabById[word.id]} size="md" />
                </dt>
                <dd className="grow">
                  <p>
                    {translated || state.locale === "kk"
                      ? text(word.meaning)
                      : word.meaning.kk}
                  </p>
                  <p className="kz mt-2">{word.example.kk}</p>
                  {translated && state.locale !== "kk" && (
                    <p className="text-ink2">{text(word.example)}</p>
                  )}
                  <button
                    className="underline py-3"
                    type="button"
                    aria-pressed={Boolean(state.notebook[word.id])}
                    onClick={() => toggleSaved(word.id)}
                  >
                    {state.notebook[word.id]
                      ? ui(
                          "Сөздіктен алып тастау",
                          "Удалить из словаря",
                          "Remove from notebook",
                        )
                      : ui(
                          "Сөздікке қосу",
                          "Добавить в словарь",
                          "Save to notebook",
                        )}
                  </button>
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="mt-8 max-w-prose">
          <h3 className="font-bold">
            {ui(
              "Тілдік тірек",
              "Грамматика в контексте",
              "Language in context",
            )}
          </h3>
          <p className="mt-3 leading-relaxed">{text(item.grammar)}</p>
          <div className="mt-4 flex items-center gap-3">
            <p className="kz text-xl">{item.model.kk}</p>
            <AudioButton text={item.model.kk} />
          </div>
        </section>
        <section className="mt-8 max-w-prose">
          <h3 className="font-bold">{ui("Диалог", "Диалог", "Dialogue")}</h3>
          {item.dialogue.slice(0, 2).map((line, i) => (
            <div className="mt-3 border-l-2 border-Forest pl-4" key={i}>
              <p className="kz">{line.kk}</p>
              {translated && state.locale !== "kk" && (
                <p className="text-ink2">{text(line)}</p>
              )}
            </div>
          ))}
        </section>
        <button
          type="button"
          className="btn-3d btn-Forest px-6 py-4 mt-8"
          onClick={() => onStartLesson(`culture-${item.id}`)}
        >
          {ui(
            "Оқу мен аралас практиканы бастау",
            "Начать чтение и смешанную практику",
            "Start reading and mixed practice",
          )}
        </button>
        <p className="content-note mt-3">
          {ui(
            "Сөздер, сәйкестендіру, диалог, сөйлем құрау және оқылым сұрағы. Аудиосыз тыңдалым тіркелмейді. Жазылым мен айтылымды адам тексереді.",
            "Слова, сопоставление, диалог, сборка предложения и вопрос по чтению. Без аудио тыңдалым не засчитывается. Письменную и устную работу проверяет человек.",
            "Words, matching, dialogue, sentence building and reading comprehension. No audio means no listening credit. Written and spoken work require human review.",
          )}
        </p>
        <label className="field mt-7">
          {ui(
            "Жазылым: осы жағдайда өзіңіз не айтар едіңіз? Үлгіні пайдаланып, 4–6 сөйлем жазыңыз. Талдау мен бір нақтылау сұрағын қосыңыз.",
            "Письмо: что вы сказали бы в этой ситуации? Напишите 4–6 предложений по модели, объясните выбор и добавьте уточняющий вопрос.",
            "Writing: what would you say in this situation? Write 4–6 sentences using the model, explain your choice and include a clarification question.",
          )}
          <textarea
            maxLength={15000}
            value={saved.notes[item.id] ?? ""}
            onChange={(e) =>
              setSaved((s) => ({
                ...s,
                notes: { ...s.notes, [item.id]: e.target.value },
              }))
            }
          />
        </label>
        <p className="mt-4">
          {ui(
            "Айтылым: серіктесіңізбен рөлдерді ауыстырып, жаңа диалог құрыңыз. Өзіндік тексеру: мақсат анық па, үлгі орынды ма, жауап сыпайы ма?",
            "Устная работа: поменяйтесь ролями с партнёром и составьте новый диалог. Проверьте ясность цели, уместность модели и уважительный ответ.",
            "Speaking: swap roles with a partner and build a new dialogue. Check that your purpose is clear, the model fits and the response is respectful.",
          )}
        </p>
        <details className="mt-6">
          <summary>
            {ui(
              "Дерек пен қайталау",
              "Источники и повторение",
              "Sources and review",
            )}
          </summary>
          <p className="content-note">
            {ui(
              "Оқиға — TIL авторлық мәтіні. Сілтеме әрі қарай оқу үшін; нақты оқиғаны не әр тілдік тұжырымды растамайды. Қайталау үшін қате жіберген сөздерді жеке практикадан табыңыз.",
              "История написана для TIL. Ссылка — для дальнейшего чтения, не подтверждение вымышленных событий или каждого языкового утверждения. Ошибки доступны в персональной практике.",
              "The story is original TIL content. This link is further reading, not verification of fictional events or every language claim. Revisit your actual errors in personal practice.",
            )}
          </p>
          <a
            className="underline py-3 inline-block"
            target="_blank"
            rel="noreferrer"
            href={item.source}
          >
            {ui("Әрі қарай оқу", "Для дальнейшего чтения", "Further reading")} ↗
          </a>
        </details>
      </article>
      <div className="mt-8 border-t border-line pt-5">
        <p className="content-note">
          {ui(
            "Жазылым осы браузерде ғана сақталады. Ортақ құрылғыда жеке деректер жазбаңыз; көшірмесін өзіңіз жүктей аласыз.",
            "Работа хранится только в этом браузере. На общем устройстве не записывайте личные данные; сохраните копию самостоятельно.",
            "Writing stays in this browser only. Avoid personal information on a shared device; download your own copy.",
          )}
        </p>
        <button
          type="button"
          className="underline py-3"
          onClick={exportWriting}
        >
          {ui(
            "Жеке жазылымды жүктеу",
            "Скачать личную письменную работу",
            "Download personal writing",
          )}
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
