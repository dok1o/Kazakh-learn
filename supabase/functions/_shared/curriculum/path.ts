import type { Curriculum } from "./schema.ts";
import { KnowledgeGraph } from "./graph.ts";
import { skillState, type Knowledge } from "./knowledge.ts";
export function generatePath(
  c: Curriculum,
  number: number,
  graph: KnowledgeGraph,
  k: Knowledge,
  now: string,
) {
  const current = c.topics.find((t) => t.number === number);
  if (!current)
    return {
      status: "topic-unverified" as const,
      current: null,
      upcoming: [],
      review: [],
      diagnostic: [],
      unlocked: true,
    };
  if (current.status !== "verified" || c.review.status !== "human-approved")
    return {
      status: "review-pending" as const,
      current,
      upcoming: [],
      review: [],
      diagnostic: [],
      unlocked: true,
    };
  const ids = graph.prerequisites(current.required);
  const review = ids
    .map((id) => ({
      id,
      label: graph.nodes.get(id)!.label,
      ...skillState(k, id, now),
      earlierTopics: c.topics
        .filter((t) => t.number < current.number && t.grammar.includes(id))
        .map((t) => t.id),
    }))
    .filter((s) => s.status === "Needs Review" || s.status === "Developing");
  return {
    status: "ready" as const,
    current,
    unlocked: true,
    diagnostic: ids.filter((id) =>
      ["Unknown", "Previously Studied"].includes(skillState(k, id, now).status),
    ),
    review,
    upcoming: c.topics
      .filter((t) => t.number > number && t.status === "verified")
      .sort((a, b) => a.number - b.number)
      .slice(0, 3),
  };
}
