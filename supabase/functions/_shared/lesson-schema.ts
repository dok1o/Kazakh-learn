import { z } from "zod";
export const blockSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(["reading", "writing", "speaking", "listening"]),
  title: z.string().min(1).max(300),
  text: z.string().min(1).max(10000),
  accepted: z.array(z.string().min(1).max(1000)).max(20),
  explanation: z.string().max(3000),
  minutes: z.number().int().min(1).max(90),
});
export const draftSchema = z
  .object({
    version: z.literal(1),
    id: z.string().min(1),
    revision: z.number().int().positive(),
    title: z.string().min(1).max(300),
    grade: z.number().int().min(1).max(11),
    objectives: z.string().min(1).max(3000),
    status: z.enum(["draft", "reviewed"]),
    blocks: z.array(blockSchema).min(1).max(50),
  })
  .superRefine((d, ctx) => {
    if (new Set(d.blocks.map((b) => b.id)).size !== d.blocks.length)
      ctx.addIssue({
        code: "custom",
        message: "Duplicate block IDs",
        path: ["blocks"],
      });
  });
export type LessonDraft = z.infer<typeof draftSchema>;
