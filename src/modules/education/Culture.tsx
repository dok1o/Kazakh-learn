"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { p } from "@/lib/product-i18n";
import { AudioButton } from "@/components/ui";
const topics = [
  {
    name: "Алматы",
    phrase: "Мен Алматыда тұрамын.",
    ru: "Я живу в Алматы.",
    en: "I live in Almaty.",
    task: "Өз қалаңыз туралы үш сөйлем жазыңыз.",
    source: "https://visitalmaty.kz/",
  },
  {
    name: "Астана",
    phrase: "Астанаға барамын.",
    ru: "Я поеду в Астану.",
    en: "I am going to Astana.",
    task: "Қай қалаға барғыңыз келеді? Неліктен?",
    source: "https://visitastana.kz/",
  },
  {
    name: "Қонақжайлық / Гостеприимство",
    phrase: "Қош келдіңіз!",
    ru: "Добро пожаловать!",
    en: "Welcome!",
    task: "Қонақты қалай қарсы аласыз? Қысқа диалог құраңыз.",
    source: "https://kazakhstan.travel/",
  },
  {
    name: "Домбыра",
    phrase: "Мен домбыра тыңдаймын.",
    ru: "Я слушаю домбру.",
    en: "I listen to the dombra.",
    task: "Қандай музыка тыңдайсыз? Екі сөйлем жазыңыз.",
    source:
      "https://ich.unesco.org/en/RL/kazakh-traditional-art-of-dombra-kuy-00996",
  },
];
export default function Culture() {
  const { state } = useStore();
  const [selected, setSelected] = useState(0);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const item = topics[selected];
  return (
    <div className="workspace">
      <p className="eyebrow">TIL / CULTURAL NOTEBOOK</p>
      <h1 className="editorial-title mt-4">{p(state.locale, "culture")}</h1>
      <p className="notice mt-7">
        {state.locale === "ru"
          ? "Языковые миниатюры — редакционный черновик, не проверенные исторические статьи. Ссылки ниже — источники для дальнейшего чтения. Расширенный культурный каталог требует фактчекинга и методической проверки."
          : "These language miniatures are editorial drafts, not verified historical articles. Links below are for further reading. A full cultural catalogue requires fact-checking and expert review."}
      </p>
      <div className="flex flex-wrap gap-2 mt-8">
        {topics.map((x, i) => (
          <button
            key={x.name}
            onClick={() => setSelected(i)}
            aria-pressed={selected === i}
            className={`btn-3d px-4 py-3 ${selected === i ? "btn-Forest" : "btn-ghost3d"}`}
          >
            {x.name}
          </button>
        ))}
      </div>
      <article className="mt-10">
        <p className="eyebrow">
          {String(selected + 1).padStart(2, "0")} / LANGUAGE IN CONTEXT
        </p>
        <h2 className="text-3xl mt-3">{item.name}</h2>
        <div className="next-module mt-6">
          <div>
            <p className="kz text-2xl">{item.phrase}</p>
            <p className="text-ink2 mt-3">
              {state.locale === "ru" ? item.ru : item.en}
            </p>
          </div>
          <AudioButton text={item.phrase} />
        </div>
        <h3 className="mt-7 font-semibold">{item.task}</h3>
        <label className="field mt-4">
          {state.locale === "ru"
            ? "Попробуйте ответить. Заметка не оценивается и не сохраняется после выхода."
            : "Try a response. This note is ungraded and is not saved after leaving."}
          <textarea
            value={notes[selected] ?? ""}
            onChange={(e) => setNotes({ ...notes, [selected]: e.target.value })}
          />
        </label>
        <a
          href={item.source}
          target="_blank"
          rel="noopener noreferrer"
          className="direction-link"
        >
          {state.locale === "ru" ? "Для дальнейшего чтения" : "Further reading"}{" "}
          ↗
        </a>
      </article>
    </div>
  );
}
