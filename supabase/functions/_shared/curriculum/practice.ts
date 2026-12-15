import type { Knowledge } from "./knowledge.ts";
import { skillState } from "./knowledge.ts";
import type { KnowledgeGraph } from "./graph.ts";
export interface PracticeItem {
  id: string;
  skillId: string;
  question: string;
  choices: string[];
  answer: string;
  explanation: string;
  difficulty: number;
}
export function recommendPractice(
  k: Knowledge,
  graph: KnowledgeGraph,
  current: string[],
  bank: PracticeItem[],
  now: string,
) {
  const relevant = new Set(graph.prerequisites(current));
  return [...graph.nodes.values()]
    .map((n) => {
      const state = skillState(k, n.id, now);
      const priority =
        (k.teacherReview.includes(n.id) ? 100 : 0) +
        (state.errors.length ? 40 : 0) +
        (state.due ? 20 : 0) +
        (relevant.has(n.id) ? 10 : 0);
      return {
        skillId: n.id,
        state,
        priority,
        reason: k.teacherReview.includes(n.id)
          ? "Teacher recommends review"
          : state.errors.length
            ? "Recent independent attempts contain errors"
            : state.due
              ? "Spaced review is due"
              : relevant.has(n.id)
                ? "Supports your current topic"
                : "No current evidence",
        items: bank.filter((p) => p.skillId === n.id),
      };
    })
    .filter((r) => r.priority > 0 && r.items.length)
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 3);
}
