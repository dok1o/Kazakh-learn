export interface KnowledgeNode {
  id: string;
  label: string;
  kind: "grammar" | "vocabulary" | "skill" | "topic";
  required: string[];
  recommended: string[];
  review: "pending" | "human-reviewed";
}
export class KnowledgeGraph {
  readonly nodes: Map<string, KnowledgeNode>;
  constructor(nodes: KnowledgeNode[]) {
    this.nodes = new Map(nodes.map((n) => [n.id, n]));
    if (this.nodes.size !== nodes.length)
      throw Error("Duplicate knowledge node");
    for (const n of nodes)
      for (const id of [...n.required, ...n.recommended])
        if (!this.nodes.has(id)) throw Error("Unknown dependency");
    this.order([...this.nodes.keys()], true);
  }
  // Both edge kinds must be acyclic; required-only traversal is available for diagnostics.
  order(ids: string[], includeRecommended = false) {
    const done = new Set<string>(),
      active = new Set<string>(),
      out: string[] = [];
    const visit = (id: string) => {
      if (active.has(id)) throw Error("Cyclic knowledge dependency");
      if (done.has(id)) return;
      const node = this.nodes.get(id);
      if (!node) throw Error("Unknown knowledge node");
      active.add(id);
      for (const next of [
        ...node.required,
        ...(includeRecommended ? node.recommended : []),
      ])
        visit(next);
      active.delete(id);
      done.add(id);
      out.push(id);
    };
    ids.forEach(visit);
    return out;
  }
  prerequisites(ids: string[]) {
    return this.order(ids);
  }
}
