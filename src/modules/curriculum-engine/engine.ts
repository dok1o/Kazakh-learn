import {
  TextbookRegistry,
  CurriculumVersionManager,
  KnowledgeGraph,
  generatePath,
  mapContext,
  cacheKey,
  generateLesson,
  type ContentCache,
  type AITransport,
  type Knowledge,
  GenerationQueue,
} from "./index";
// Composition service. No model credentials, automatic year generation or UI state inside.
export class AdaptiveCurriculumEngine {
  constructor(
    readonly registry: TextbookRegistry,
    readonly versions: CurriculumVersionManager,
    readonly graph: KnowledgeGraph,
    readonly cache: ContentCache,
    readonly queue: GenerationQueue,
    private ai: AITransport | null,
  ) {}
  plan(input: {
    curriculumId: string;
    version: string;
    bookId: string;
    number: number;
    knowledge: Knowledge;
    now: string;
  }) {
    const book = this.registry.get(input.bookId),
      c = this.versions.get(input.curriculumId, input.version);
    if (!c || c.bookId !== book.id)
      throw Error("Curriculum edition unavailable");
    return {
      book,
      curriculum: c,
      path: generatePath(
        c,
        input.number,
        this.graph,
        input.knowledge,
        input.now,
      ),
    };
  }
  async request(
    input: Parameters<AdaptiveCurriculumEngine["plan"]>[0] & {
      language: "kk" | "ru" | "en";
      model: string;
      promptVersion: string;
    },
  ) {
    const { book, curriculum: c, path } = this.plan(input);
    if (path.status !== "ready" || !path.current)
      return { status: "verified-topic-unavailable" as const, entry: null };
    const context = mapContext(c, book, path.current.id, {
      language: input.language,
      model: input.model,
      promptVersion: input.promptVersion,
    });
    const key = await cacheKey(context);
    // Read cache before reserving any generation budget, including offline requests.
    if ((await this.cache.get(key)) || !this.ai)
      return generateLesson(context, null, this.cache);
    return this.queue.enqueue(key, () =>
      generateLesson(context, this.ai, this.cache),
    );
  }
  async prefetch(
    input: Parameters<AdaptiveCurriculumEngine["request"]>[0],
    consentToSpend: boolean,
  ) {
    if (!consentToSpend || !this.ai) return [];
    const { path } = this.plan(input);
    return Promise.allSettled(
      path.upcoming
        .slice(0, 2)
        .map((t) => this.request({ ...input, number: t.number })),
    );
  }
}
