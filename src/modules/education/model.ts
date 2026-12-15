import { z } from "zod";
export const schoolPlanSchema = z.object({
  version: z.literal(1),
  grade: z.number().int().min(1).max(11),
  instructionLanguage: z.enum(["kk", "ru", "other"]),
  subject: z.enum(["Қазақ тілі", "Қазақ тілі мен әдебиеті"]),
  quarter: z.number().int().min(1).max(4),
  textbook: z.string().max(300),
  topic: z.string().min(1).max(300),
  tasks: z.array(
    z.object({
      id: z.string(),
      skill: z.enum(["Тыңдалым", "Айтылым", "Оқылым", "Жазылым"]),
      instruction: z.string().max(2000),
      response: z.string().max(10000),
      done: z.boolean(),
    }),
  ),
});
export type SchoolPlan = z.infer<typeof schoolPlanSchema>;
export const initialPlan: SchoolPlan = {
  version: 1,
  grade: 11,
  instructionLanguage: "ru",
  subject: "Қазақ тілі мен әдебиеті",
  quarter: 1,
  textbook: "",
  topic: "",
  tasks: [],
};
export function createSkillTasks(topic: string): SchoolPlan["tasks"] {
  return [
    {
      skill: "Тыңдалым" as const,
      instruction: `«${topic}»: выберите с преподавателем аудиотекст. Прослушайте и запишите главную мысль и два факта.`,
    },
    {
      skill: "Айтылым" as const,
      instruction: `«${topic}»: подготовьте устное высказывание. Проверьте: понятна ли основная мысль, приведены ли примеры, связаны ли предложения? Оценка — самостоятельно или с преподавателем, не автоматически.`,
    },
    {
      skill: "Оқылым" as const,
      instruction: `«${topic}»: выберите с преподавателем короткий текст. Определите тему, основную мысль и подтверждающую её цитату.`,
    },
    {
      skill: "Жазылым" as const,
      instruction: `«${topic}»: напишите связный абзац: тезис, аргумент, пример, вывод. Перечитайте и проверьте связность и окончания.`,
    },
  ].map((t, i) => ({ ...t, id: `${topic}/${i}`, response: "", done: false }));
}
