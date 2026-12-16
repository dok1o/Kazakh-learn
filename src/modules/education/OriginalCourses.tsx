"use client";
import { editorialText } from "@/lib/editorial-i18n";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import SchoolLearning from "./SchoolLearning";
import { originalPacks } from "@/modules/curriculum-engine/original-lessons";
export default function OriginalCourses() {
  const interfaceLocale = useStore().state.locale;

  const { state } = useStore();
  const [grade, setGrade] = useState(1),
    [ready, setReady] = useState(false);
  const t = (kk: string, ru: string, en: string) =>
    state.locale === "kk" ? kk : state.locale === "ru" ? ru : en;
  useEffect(() => {
    try {
      const n = Number(localStorage.getItem("til-original-course-grade"));
      if (Number.isInteger(n) && n >= 1 && n <= 11) setGrade(n);
    } catch {}
    setReady(true);
  }, []);
  return (
    <details
      className="mt-8 border-t border-line py-5"
      aria-label={editorialText(interfaceLocale, "interface.23")}
    >
      <summary className="font-semibold text-xl">
        {t(
          "1–11 сынып: TIL авторлық сабақтары",
          "1–11 классы: авторские уроки TIL",
          "Grades 1–11: original TIL lessons",
        )}
      </summary>
      <p className="notice mt-4">
        {t(
          "77 дербес оқылым сабағы. Сынып пен тоқсанға орналастыру — редакциялық ұсыныс; бұл толық мемлекеттік бағдарлама емес. Кез келген тақырыптан бастауға болады. Мұғалімнің тексеруі қажет.",
          "77 самостоятельных уроков с оригинальными текстами. Распределение по классам и четвертям — редакционное предложение, не полная государственная программа. Начните с любой темы. Требуется проверка преподавателем.",
          "77 independent original reading lessons. Grade and quarter placement is an editorial proposal, not a complete official programme. Start at any topic. Teacher review is required.",
        )}
      </p>
      <label className="field mt-4">
        {t("Курс сыныбы", "Класс авторского курса", "Original course grade")}
        <select
          aria-label={editorialText(interfaceLocale, "interface.24")}
          value={grade}
          onChange={(e) => {
            const n = Number(e.target.value);
            setGrade(n);
            try {
              localStorage.setItem("til-original-course-grade", String(n));
            } catch {}
          }}
        >
          {Array.from({ length: 11 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n} · {originalPacks.filter((p) => p.grade === n).length}{" "}
              {t("сабақ", "уроков", "lessons")}
            </option>
          ))}
        </select>
      </label>
      {ready && (
        <SchoolLearning key={grade} bookId={`til-original-grade-${grade}`} />
      )}
    </details>
  );
}
