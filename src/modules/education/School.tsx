"use client";
import { useEffect, useState } from "react";
import Curriculum from "./Curriculum";
import TextbookWorkspace from "./TextbookWorkspace";
import Classroom from "./Classroom";
import {
  initialPlan,
  schoolPlanSchema,
  createSkillTasks,
  type SchoolPlan,
} from "./model";
import { useStore } from "@/lib/store";
import { p } from "@/lib/product-i18n";
export default function School() {
  const { state } = useStore();
  const ru = state.locale !== "en";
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
        setMessage(
          ru
            ? "Не удалось сохранить план. Освободите место в браузере."
            : "Could not save the plan. Check browser storage.",
        );
      }
  }, [plan, ready, ru]);
  const update = (patch: Partial<SchoolPlan>) =>
    setPlan((s) => ({ ...s, ...patch }));
  return (
    <div className="workspace">
      <p className="eyebrow">TIL EDUCATION / {p(state.locale, "local")}</p>
      <h1 className="editorial-title mt-4">{p(state.locale, "education")}</h1>
      <p className="notice mt-7">
        {ru
          ? "Личный учебный план, не официальная школьная программа. Ниже доступен частичный каталог метаданных и пилот 11 класса. Укажите тему вручную с преподавателем. Выбор класса сохраняет предпочтения, но не означает наличие готового курса для этого класса."
          : "A personal study planner, not an official school curriculum. A partial metadata catalogue and grade 11 pilot are available below. Enter a topic with your teacher. Selecting a grade saves your preference; it does not imply a complete grade-specific course."}
      </p>
      <TextbookWorkspace />
      <Curriculum />
      <Classroom />
      <form
        className="grid sm:grid-cols-2 gap-5 mt-8"
        onSubmit={(e) => {
          e.preventDefault();
          if (
            plan.tasks.length &&
            !confirm(
              ru
                ? "Заменить задания? Существующие ответы будут потеряны."
                : "Replace tasks? Existing responses will be lost.",
            )
          )
            return;
          update({ tasks: createSkillTasks(plan.topic.trim()) });
        }}
      >
        <label className="field">
          {ru ? "Класс" : "Grade"}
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
          {ru ? "Язык обучения" : "Instruction language"}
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
            <option value="other">{ru ? "Другой" : "Other"}</option>
          </select>
        </label>
        <label className="field">
          {ru ? "Предмет" : "Subject"}
          <select
            value={plan.subject}
            onChange={(e) =>
              update({ subject: e.target.value as SchoolPlan["subject"] })
            }
          >
            <option>Қазақ тілі</option>
            <option>Қазақ тілі мен әдебиеті</option>
          </select>
        </label>
        <label className="field">
          {ru ? "Четверть" : "Quarter"}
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
          {ru
            ? "Учебник и издание (необязательно, ручной ввод)"
            : "Textbook and edition (optional, manual entry)"}
          <input
            maxLength={300}
            value={plan.textbook}
            onChange={(e) => update({ textbook: e.target.value })}
          />
        </label>
        <label className="field sm:col-span-2">
          {ru ? "Тема от преподавателя" : "Teacher-provided topic"}
          <input
            required
            maxLength={300}
            value={plan.topic}
            onChange={(e) => update({ topic: e.target.value })}
          />
        </label>
        <button className="btn-3d btn-Forest px-5 py-3 justify-self-start">
          {ru
            ? "Создать план самостоятельной работы"
            : "Create a self-study plan"}
        </button>
      </form>
      <p role="status">{message}</p>
      <section className="mt-10">
        <p className="eyebrow">
          {ru ? "Четыре навыка / Самооценка" : "Four skills / Self-assessment"}
        </p>
        {plan.tasks.map((task) => (
          <article className="border-b border-line py-7" key={task.id}>
            <div className="flex justify-between gap-4">
              <h2 className="text-xl font-semibold">{task.skill}</h2>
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
                {ru ? "Выполнено" : "Completed"}
              </label>
            </div>
            <p className="text-ink2 mt-3 leading-relaxed">{task.instruction}</p>
            <label className="field mt-4">
              {ru
                ? "Ваш ответ / заметки для обсуждения"
                : "Your response / discussion notes"}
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
      <p className="content-note">
        {ru
          ? "Задания являются авторскими рамками самостоятельной работы. Тексты и аудио подбираются с преподавателем. Автоматическая оценка устной речи не производится."
          : "These are original self-study task frameworks. Texts and audio must be selected with a teacher. Spoken language is not automatically assessed."}
      </p>
    </div>
  );
}
