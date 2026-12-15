import { z } from "zod";
export const positionSchema = z.object({
  bookId: z.string().min(1).max(100),
  quarter: z.number().int().min(1).max(4),
  section: z.string().max(300),
  topic: z.string().min(1).max(500),
  number: z.number().int().min(1).max(9999).nullable(),
  page: z.number().int().min(1).max(9999).nullable(),
  origin: z.enum(["learner", "teacher"]),
});
export type Position = z.infer<typeof positionSchema>;
export const evidenceSchema = z.object({
  bookId: z.string(),
  topic: z.string(),
  status: z.enum(["previously-studied", "review-needed", "task-confirmed"]),
  taskId: z.string().optional(),
  at: z.string(),
});
export const trajectorySchema = z.object({
  version: z.literal(1),
  mode: z.enum(["independent", "school-sync", "assignments"]),
  current: positionSchema.nullable(),
  history: z.array(positionSchema),
  evidence: z.array(evidenceSchema),
});
export type Trajectory = z.infer<typeof trajectorySchema>;
export const emptyTrajectory: Trajectory = {
  version: 1,
  mode: "school-sync",
  current: null,
  history: [],
  evidence: [],
};
export function moveTo(state: Trajectory, position: Position): Trajectory {
  const valid = positionSchema.parse(position);
  return { ...state, current: valid, history: [...state.history, valid] };
}
export function mastery(state: Trajectory, bookId: string, topic: string) {
  return (
    [...state.evidence]
      .reverse()
      .find((e) => e.bookId === bookId && e.topic === topic)?.status ??
    "unknown"
  );
}
export function selfReport(
  state: Trajectory,
  status: "previously-studied" | "review-needed",
): Trajectory {
  if (!state.current) return state;
  return {
    ...state,
    evidence: [
      ...state.evidence,
      {
        bookId: state.current.bookId,
        topic: state.current.topic,
        status,
        at: new Date().toISOString(),
      },
    ],
  };
}
// A skipped question is missing evidence, never a diagnosed gap.
export function diagnose(answers: Record<string, string>) {
  const skills = [
    {
      id: "locative",
      answer: "кітапханада",
      label: "Жатыс септік",
      practice:
        "Мектепте, кітапханада: -да/-де, -та/-те. Қайда? деген сұраққа үш сөйлем жазыңыз.",
    },
    {
      id: "possessive",
      answer: "кітабым",
      label: "Тәуелдік жалғау",
      practice:
        "Менің кітабым, сенің кітабың. Екі затты өзіңізге және досыңызға қатысты сипаттаңыз.",
    },
  ];
  return skills.map((s) => ({
    ...s,
    result:
      !answers[s.id] || answers[s.id] === "skip"
        ? "unknown"
        : answers[s.id] === s.answer
          ? "confirmed"
          : "gap",
  }));
}
