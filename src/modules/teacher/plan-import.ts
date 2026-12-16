import { z } from "zod";
import { draftSchema, type LessonDraft } from "./model";
export const planSchema = z.object({
  version: z.literal(1),
  title: z.string().trim().min(1).max(300),
  grade: z.number().int().min(1).max(11),
  rows: z
    .array(
      z.object({
        topic: z.string().trim().min(1).max(500),
        objective: z.string().trim().min(1).max(3000),
        hours: z.number().positive().max(200),
        quarter: z.number().int().min(1).max(4),
      }),
    )
    .min(1)
    .max(200),
});
export type TeachingPlan = z.infer<typeof planSchema>;
export class PlanImportError extends Error {
  constructor(public code: "size" | "format" | "headers" | "rows") {
    super(code);
  }
}
/** Local quoted TSV, including multiline spreadsheet cells. No execution or external requests. */
export function parseTsv(text: string): string[][] {
  if (new TextEncoder().encode(text).length > 200000)
    throw new PlanImportError("size");
  const rows: string[][] = [];
  let row: string[] = [],
    cell = "",
    quoted = false,
    closed = false;
  const push = () => {
    row.push(cell.trim());
    cell = "";
    closed = false;
  };
  text = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  for (let n = 0; n < text.length; n++) {
    const c = text[n];
    if (quoted) {
      if (c === '"') {
        if (text[n + 1] === '"') {
          cell += '"';
          n++;
        } else {
          quoted = false;
          closed = true;
        }
      } else cell += c;
      continue;
    }
    if (c === '"') {
      if (cell || closed) throw new PlanImportError("format");
      quoted = true;
    } else if (c === "\t") {
      push();
    } else if (c === "\n") {
      push();
      if (row.some(Boolean)) rows.push(row);
      row = [];
    } else {
      if (closed && !/\s/.test(c)) throw new PlanImportError("format");
      if (!closed) cell += c;
    }
  }
  if (quoted) throw new PlanImportError("format");
  push();
  if (row.some(Boolean)) rows.push(row);
  if (rows.length < 2 || rows.some((r) => r.length !== rows[0].length))
    throw new PlanImportError("rows");
  return rows;
}
const aliases: Record<string, string> = {
  тақырып: "topic",
  тема: "topic",
  topic: "topic",
  мақсат: "objective",
  цель: "objective",
  objective: "objective",
  сағат: "hours",
  часы: "hours",
  hours: "hours",
  тоқсан: "quarter",
  четверть: "quarter",
  quarter: "quarter",
  кезең: "stage",
  этап: "stage",
  stage: "stage",
  мазмұн: "content",
  содержание: "content",
  content: "content",
  минут: "minutes",
  минуты: "minutes",
  minutes: "minutes",
};
function records(text: string, expected: string[]) {
  const [head, ...body] = parseTsv(text);
  const keys = head.map((h) => aliases[h.toLowerCase()]);
  if (
    new Set(keys).size !== keys.length ||
    expected.some((k) => !keys.includes(k)) ||
    keys.some((k) => !expected.includes(k))
  )
    throw new PlanImportError("headers");
  return body.map((row) => Object.fromEntries(keys.map((k, i) => [k, row[i]])));
}
export function importKtj(
  text: string,
  title: string,
  grade: number,
): TeachingPlan {
  const rows = records(text, ["topic", "objective", "hours", "quarter"]);
  const parsed = planSchema.safeParse({
    version: 1,
    title,
    grade,
    rows: rows.map((r) => ({
      ...r,
      hours: Number(r.hours.replace(",", ".")),
      quarter: Number(r.quarter),
    })),
  });
  if (!parsed.success) throw new PlanImportError("rows");
  return parsed.data;
}
export function importQmj(
  text: string,
  title: string,
  grade: number,
  objectives: string,
): LessonDraft {
  const rows = records(text, ["stage", "content", "minutes"]);
  const parsed = draftSchema.safeParse({
    version: 1,
    id: crypto.randomUUID(),
    revision: 1,
    status: "draft",
    title,
    grade,
    objectives,
    blocks: rows.map((r) => ({
      id: crypto.randomUUID(),
      kind: "reading",
      title: r.stage,
      text: r.content,
      minutes: Number(r.minutes),
      accepted: [],
      explanation: "",
    })),
  });
  if (!parsed.success) throw new PlanImportError("rows");
  return parsed.data;
}
export function planTsv(p: TeachingPlan): string {
  const quote = (v: unknown) =>
    `"${String(v)
      .replace(/^([\s]*[=+@-])/, "'$1")
      .replace(/"/g, '""')}"`;
  return [
    ["Тақырып", "Мақсат", "Сағат", "Тоқсан"],
    ...planSchema
      .parse(p)
      .rows.map((r) => [r.topic, r.objective, r.hours, r.quarter]),
  ]
    .map((r) => r.map(quote).join("\t"))
    .join("\n");
}
