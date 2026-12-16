"use client";
import { useEffect, useState } from "react";
import OriginalCourses from "./OriginalCourses";
import Curriculum from "./Curriculum";
import FoundationLibrary from "../curriculum-engine/FoundationLibrary";
import TextbookWorkspace from "./TextbookWorkspace";
import Classroom from "./Classroom";
import {
  initialPlan,
  schoolPlanSchema,
  createSkillTasks,
  type SchoolPlan,
} from "./model";
import { useStore } from "@/lib/store";
import { editorialText } from "@/lib/editorial-i18n";
import { p } from "@/lib/product-i18n";
export default function School() {
  const interfaceLocale = useStore().state.locale;

  const { state } = useStore();
  const [plan, setPlan] = useState<SchoolPlan>(initialPlan);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    try {
      const result = schoolPlanSchema.safeParse(
        JSON.parse(localStorage.getItem("til-school-v1") ?? "null"),
      );
      if (result.success) setPlan(result.data);
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("til-school-v1", JSON.stringify(plan));
      } catch {
        setMessage(editorialText(state.locale, "school.0"));
      }
  }, [plan, ready, state.locale]);
  const labels = {
    Тыңдалым: ["Listening", "Аудирование", "Тыңдалым"],
    Айтылым: ["Speaking", "Говорение", "Айтылым"],
    Оқылым: ["Reading", "Чтение", "Оқылым"],
    Жазылым: ["Writing", "Письмо", "Жазылым"],
  };
  const instructions = {
    Тыңдалым: [
      "Choose a permitted audio text with your teacher. Listen and note the main idea and two facts. Without audio this is preparation, not listening assessment.",
      "Выберите с преподавателем разрешённый аудиотекст. Прослушайте и запишите главную мысль и два факта. Без аудио это подготовка, не оценка аудирования.",
      "Мұғаліммен рұқсат етілген аудиомәтін таңдаңыз. Тыңдап, негізгі ой мен екі деректі жазыңыз. Аудиосыз бұл — дайындық, тыңдалымды бағалау емес.",
    ],
    Айтылым: [
      "Prepare a short talk. Check the main idea, examples and coherence. Assess it yourself or with a teacher, not automatically.",
      "Подготовьте устное высказывание. Проверьте основную мысль, примеры и связность. Оцените самостоятельно или с преподавателем, не автоматически.",
      "Ауызша сөз дайындаңыз. Негізгі ойды, мысалдар мен байланыстылықты тексеріңіз. Өзіңіз не мұғаліммен бағалаңыз, автоматты түрде емес.",
    ],
    Оқылым: [
      "Choose a short text with your teacher. Identify its topic, main idea and a supporting quotation.",
      "Выберите с преподавателем короткий текст. Определите тему, основную мысль и подтверждающую цитату.",
      "Мұғаліммен қысқа мәтін таңдаңыз. Тақырыпты, негізгі ойды және оны растайтын дәйексөзді анықтаңыз.",
    ],
    Жазылым: [
      "Write a coherent paragraph: claim, reason, example, conclusion. Reread and check coherence and endings.",
      "Напишите связный абзац: тезис, аргумент, пример, вывод. Перечитайте, проверьте связность и окончания.",
      "Байланысты абзац жазыңыз: тезис, дәлел, мысал, қорытынды. Қайта оқып, байланыстылық пен жалғауларды тексеріңіз.",
    ],
  };
  const languageIndex =
    state.locale === "en" ? 0 : state.locale === "ru" ? 1 : 2;
  const update = (patch: Partial<SchoolPlan>) =>
    setPlan((s) => ({ ...s, ...patch }));
  return (
    <div className="workspace">
      <p className="eyebrow">
        {editorialText(interfaceLocale, "interface.25")}
        {p(state.locale, "local")}
      </p>
      <h1 className="editorial-title mt-4">{p(state.locale, "education")}</h1>
      <p className="notice mt-7">{editorialText(state.locale, "school.1")}</p>
      <TextbookWorkspace />
      <OriginalCourses />
      <FoundationLibrary />
      <Curriculum />
      <Classroom />
      <form
        className="grid sm:grid-cols-2 gap-5 mt-8"
        onSubmit={(e) => {
          e.preventDefault();
          if (
            plan.tasks.length &&
            !confirm(editorialText(state.locale, "school.2"))
          )
            return;
          update({ tasks: createSkillTasks(plan.topic.trim()) });
        }}
      >
        <label className="field">
          {editorialText(state.locale, "school.3")}
          <select
            value={plan.grade}
            onChange={(e) => update({ grade: Number(e.target.value) })}
          >
            {Array.from({ length: 11 }, (_, i) => (
              <option key={i + 1}>{i + 1}</option>
            ))}
          </select>
        </label>
        <label className="field">
          {editorialText(state.locale, "school.4")}
          <select
            value={plan.instructionLanguage}
            onChange={(e) =>
              update({
                instructionLanguage: e.target
                  .value as SchoolPlan["instructionLanguage"],
              })
            }
          >
            <option value="kk">Қазақша</option>
            <option value="ru">Русский</option>
            <option value="other">
              {editorialText(state.locale, "school.5")}
            </option>
          </select>
        </label>
        <label className="field">
          {editorialText(state.locale, "school.6")}
          <select
            value={plan.subject}
            onChange={(e) =>
              update({ subject: e.target.value as SchoolPlan["subject"] })
            }
          >
            <option value="Қазақ тілі">
              {state.locale === "kk"
                ? "Қазақ тілі"
                : state.locale === "ru"
                  ? "Казахский язык"
                  : "Kazakh language"}
            </option>
            <option value="Қазақ тілі мен әдебиеті">
              {state.locale === "kk"
                ? "Қазақ тілі мен әдебиеті"
                : state.locale === "ru"
                  ? "Казахский язык и литература"
                  : "Kazakh language and literature"}
            </option>
          </select>
        </label>
        <label className="field">
          {editorialText(state.locale, "school.7")}
          <select
            value={plan.quarter}
            onChange={(e) => update({ quarter: Number(e.target.value) })}
          >
            {[1, 2, 3, 4].map((q) => (
              <option key={q}>{q}</option>
            ))}
          </select>
        </label>
        <label className="field sm:col-span-2">
          {editorialText(state.locale, "school.8")}
          <input
            maxLength={300}
            value={plan.textbook}
            onChange={(e) => update({ textbook: e.target.value })}
          />
        </label>
        <label className="field sm:col-span-2">
          {editorialText(state.locale, "school.9")}
          <input
            required
            maxLength={300}
            value={plan.topic}
            onChange={(e) => update({ topic: e.target.value })}
          />
        </label>
        <button className="btn-3d btn-Forest px-5 py-3 justify-self-start">
          {editorialText(state.locale, "school.10")}
        </button>
      </form>
      <p role="status">{message}</p>
      <section className="mt-10">
        <p className="eyebrow">{editorialText(state.locale, "school.11")}</p>
        {plan.tasks.map((task) => (
          <article className="border-b border-line py-7" key={task.id}>
            <div className="flex justify-between gap-4">
              <h2 className="text-xl font-semibold">
                {labels[task.skill][languageIndex]}
              </h2>
              <label className="flex gap-2 items-center text-sm">
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={(e) =>
                    update({
                      tasks: plan.tasks.map((t) =>
                        t.id === task.id ? { ...t, done: e.target.checked } : t,
                      ),
                    })
                  }
                />
                {editorialText(state.locale, "school.12")}
              </label>
            </div>
            <p className="text-ink2 mt-3 leading-relaxed">{`«${plan.topic}»: ${instructions[task.skill][languageIndex]}`}</p>
            <label className="field mt-4">
              {editorialText(state.locale, "school.13")}
              <textarea
                maxLength={10000}
                value={task.response}
                onChange={(e) =>
                  update({
                    tasks: plan.tasks.map((t) =>
                      t.id === task.id ? { ...t, response: e.target.value } : t,
                    ),
                  })
                }
              />
            </label>
          </article>
        ))}
      </section>
      <p className="content-note">{editorialText(state.locale, "school.14")}</p>
    </div>
  );
}
