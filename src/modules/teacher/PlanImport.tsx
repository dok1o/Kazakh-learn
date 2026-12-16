"use client";
import { editorialText } from "@/lib/editorial-i18n";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { schoolLessons } from "../education/school-lessons";
import { schoolLessonToDraft, type LessonDraft } from "./model";
import {
  importQmj,
  importKtj,
  planSchema,
  planTsv,
  PlanImportError,
  type TeachingPlan,
} from "./plan-import";
export default function PlanImport({
  onLoad,
}: {
  onLoad: (d: LessonDraft) => void;
}) {
  const interfaceLocale = useStore().state.locale;

  const { state } = useStore();
  const i = state.locale === "kk" ? 0 : state.locale === "ru" ? 1 : 2;
  const t = (kk: string, ru: string, en: string) => [kk, ru, en][i];
  const [kind, setKind] = useState("qmj"),
    [text, setText] = useState(""),
    [title, setTitle] = useState(""),
    [grade, setGrade] = useState(11),
    [objectives, setObjectives] = useState(""),
    [plan, setPlan] = useState<TeachingPlan | null>(null),
    [preview, setPreview] = useState<LessonDraft | null>(null),
    [message, setMessage] = useState("");
  useEffect(() => {
    try {
      const data = planSchema.safeParse(
        JSON.parse(localStorage.getItem("til-teacher-ktj-v1") ?? "null"),
      );
      if (data.success) setPlan(data.data);
    } catch {}
  }, []);
  function parse() {
    setMessage("");
    setPreview(null);
    try {
      if (kind === "qmj") setPreview(importQmj(text, title, grade, objectives));
      else setPlan(importKtj(text, title, grade));
    } catch (e) {
      const code = e instanceof PlanImportError ? e.code : "rows";
      setMessage(
        code === "size"
          ? t("200 КБ шегі.", "Лимит 200 КБ.", "200 KB limit.")
          : code === "headers"
            ? t(
                "Бағандар үлгіге дәл сәйкес болуы керек.",
                "Колонки должны точно соответствовать шаблону.",
                "Columns must match the template exactly.",
              )
            : t(
                "Кестені тексеріңіз: бос ұяшық, сан, баған саны немесе тырнақша қате. Ештеңе сақталмады.",
                "Проверьте таблицу: пустые ячейки, числа, число колонок или кавычки. Ничего не сохранено.",
                "Check empty cells, numbers, column counts and quotes. Nothing was saved.",
              ),
      );
    }
  }
  return (
    <details
      className="mt-6 border-y border-line py-4"
      aria-label={editorialText(interfaceLocale, "interface.32")}
    >
      <summary>
        {t(
          "ҚМЖ / КТЖ: AI-сыз жеке импорт",
          "ҚМЖ / КТЖ: приватный импорт без AI",
          "ҚМЖ / КТЖ: private import without AI",
        )}
      </summary>
      <p className="notice mt-3">
        {t(
          "Кестені жергілікті өңдеу. Word/Excel кестесін төмендегі бағандармен TSV ретінде сақтаңыз не көшіріңіз. PDF сканының OCR мәтінін алдымен түзетіп, кестеге келтіріңіз. Жүктеу автоматты түрде жарияламайды және ресми сәйкестікті растамайды.",
          "Таблица обрабатывается локально. Сохраните или вставьте таблицу Word/Excel как TSV с колонками ниже. OCR скана PDF сначала исправьте и приведите к таблице. Импорт не публикует материал и не подтверждает официальное соответствие.",
          "Processed locally. Save or paste a Word/Excel table as TSV with the columns below. Correct scanned-PDF OCR and arrange it as a table first. Import neither publishes nor verifies official alignment.",
        )}
      </p>
      <label className="field mt-3">
        {t("Жоспар түрі", "Тип плана", "Plan type")}
        <select
          value={kind}
          onChange={(e) => {
            setKind(e.target.value);
            setPreview(null);
            setMessage("");
          }}
        >
          <option value="qmj">ҚМЖ</option>
          <option value="ktj">КТЖ</option>
        </select>
      </label>
      <label className="field mt-3">
        {t("Жоспар атауы", "Название плана", "Plan title")}
        <input
          maxLength={300}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </label>
      <label className="field mt-3">
        {t("Жоспар сыныбы", "Класс плана", "Plan grade")}
        <select
          value={grade}
          onChange={(e) => setGrade(Number(e.target.value))}
        >
          {Array.from({ length: 11 }, (_, n) => (
            <option key={n + 1}>{n + 1}</option>
          ))}
        </select>
      </label>
      {kind === "qmj" && (
        <label className="field mt-3">
          {t(
            "Жоспардың оқу мақсаты",
            "Учебная цель плана",
            "Plan learning objective",
          )}
          <textarea
            value={objectives}
            maxLength={3000}
            onChange={(e) => setObjectives(e.target.value)}
          />
        </label>
      )}
      <p className="content-note mt-3">
        {kind === "qmj"
          ? t(
              "Бағандар: Кезең, Мазмұн, Минут. 1–50 кезең; 1–90 минут.",
              "Колонки: Этап, Содержание, Минуты. 1–50 этапов; 1–90 минут.",
              "Columns: Stage, Content, Minutes. 1–50 stages; 1–90 minutes.",
            )
          : t(
              "Бағандар: Тақырып, Мақсат, Сағат, Тоқсан. 1–200 тақырып; тоқсан 1–4.",
              "Колонки: Тема, Цель, Часы, Четверть. 1–200 тем; четверть 1–4.",
              "Columns: Topic, Objective, Hours, Quarter. 1–200 topics; quarter 1–4.",
            )}
      </p>
      <label className="field mt-3">
        {t("TSV файлы (200 КБ)", "Файл TSV (200 КБ)", "TSV file (200 KB)")}
        <input
          type="file"
          accept=".tsv,.txt,text/tab-separated-values,text/plain"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            if (f.size > 200000 || !/\.(tsv|txt)$/i.test(f.name)) {
              setMessage(
                t(
                  "Тек TSV/TXT, 200 КБ дейін.",
                  "Только TSV/TXT до 200 КБ.",
                  "Only TSV/TXT up to 200 KB.",
                ),
              );
              return;
            }
            try {
              setText(await f.text());
              setPreview(null);
              setMessage("");
            } catch {
              setMessage(
                t(
                  "Файл оқылмады.",
                  "Не удалось прочитать файл.",
                  "Could not read file.",
                ),
              );
            }
          }}
        />
      </label>
      <label className="field mt-3">
        {t("Жоспар кестесі (TSV)", "Таблица плана (TSV)", "Plan table (TSV)")}
        <textarea
          value={text}
          maxLength={200000}
          rows={8}
          onChange={(e) => {
            setText(e.target.value);
            setPreview(null);
          }}
        />
      </label>
      <button
        className="btn-3d btn-ghost3d px-4 py-3 mt-3"
        onClick={parse}
        disabled={
          !title.trim() ||
          !text.trim() ||
          (kind === "qmj" && !objectives.trim())
        }
      >
        {t(
          "Алдын ала тексеру",
          "Предпросмотр и проверка",
          "Preview and validate",
        )}
      </button>
      {preview && (
        <section className="mt-4">
          <h3>{preview.title}</h3>
          <ol>
            {preview.blocks.map((b) => (
              <li key={b.id}>
                <strong>
                  {b.title} · {b.minutes}
                </strong>
                <p className="whitespace-pre-wrap">{b.text}</p>
              </li>
            ))}
          </ol>
          <p className="notice">
            {t(
              "Кезеңдер бағаланбайтын оқылым блоктары ретінде импортталады. Тапсырма түрін, жауаптарын және бағалау өлшемдерін редакторда өзіңіз тексеріңіз.",
              "Этапы импортируются как неоцениваемые блоки чтения. Типы заданий, ответы и критерии проверьте в редакторе.",
              "Stages import as ungraded reading blocks. Review task types, answer keys and rubrics in the editor.",
            )}
          </p>
          <button
            className="btn-3d btn-ghost3d px-4 py-3"
            onClick={() => onLoad(preview)}
          >
            {t(
              "Растау және редакторда ашу",
              "Подтвердить и открыть в редакторе",
              "Confirm and open in editor",
            )}
          </button>
        </section>
      )}
      {plan && (
        <section
          className="mt-4"
          aria-label={editorialText(interfaceLocale, "interface.33")}
        >
          <h3>
            {plan.title} · {plan.grade}
          </h3>
          <p>
            {plan.rows.reduce((n, r) => n + r.hours, 0)}{" "}
            {t(
              "сағат (импорттағы мән)",
              "часов (значение из импорта)",
              "hours (from imported values)",
            )}
          </p>
          <ol>
            {plan.rows.map((r, n) => (
              <li key={n} className="py-3 border-b border-line">
                <strong>
                  {n + 1}. {r.topic}
                </strong>
                <p>{r.objective}</p>
                <p>
                  {r.quarter} · {r.hours}
                </p>
                <label className="field">
                  {t(
                    "Сәйкес материалды қолмен таңдаңыз",
                    "Выберите подходящий материал вручную",
                    "Manually choose suitable material",
                  )}
                  <select
                    value=""
                    onChange={(e) => {
                      const lesson = schoolLessons.find(
                        (l) => l.id === e.target.value,
                      );
                      if (lesson) onLoad(schoolLessonToDraft(lesson));
                    }}
                  >
                    <option value="">—</option>
                    {schoolLessons
                      .filter((l) => l.grade === plan.grade)
                      .map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.title}
                        </option>
                      ))}
                  </select>
                </label>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-3 mt-3">
            <button
              className="btn-3d btn-ghost3d px-4 py-3"
              onClick={() => {
                try {
                  localStorage.setItem(
                    "til-teacher-ktj-v1",
                    JSON.stringify(plan),
                  );
                  setMessage(
                    t(
                      "Осы құрылғыда сақталды.",
                      "Сохранено на этом устройстве.",
                      "Saved on this device.",
                    ),
                  );
                } catch {
                  setMessage(
                    t(
                      "Сақталмады: құрылғы жадын тексеріңіз.",
                      "Не сохранено: проверьте хранилище устройства.",
                      "Not saved: check device storage.",
                    ),
                  );
                }
              }}
            >
              {t(
                "КТЖ-ны құрылғыда сақтау",
                "Сохранить КТЖ на устройстве",
                "Save КТЖ on device",
              )}
            </button>
            <button
              className="btn-3d btn-ghost3d px-4 py-3"
              onClick={() => {
                const url = URL.createObjectURL(
                  new Blob([planTsv(plan)], {
                    type: "text/tab-separated-values;charset=utf-8",
                  }),
                );
                const a = document.createElement("a");
                a.href = url;
                a.download = "til-private-ktj.tsv";
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 0);
              }}
            >
              {t("Кестені экспорттау", "Экспорт таблицы", "Export table")}
            </button>
            <button
              className="underline py-3"
              onClick={() => {
                try {
                  localStorage.removeItem("til-teacher-ktj-v1");
                  setPlan(null);
                } catch {
                  setMessage(
                    t("Жойылмады.", "Не удалено.", "Could not delete."),
                  );
                }
              }}
            >
              {t(
                "КТЖ-ны құрылғыдан жою",
                "Удалить КТЖ с устройства",
                "Delete КТЖ from device",
              )}
            </button>
          </div>
        </section>
      )}
      <p role="status">{message}</p>
    </details>
  );
}
