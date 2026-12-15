import { describe, it, expect, vi } from "vitest";
import {
  TextbookRegistry,
  parseCurriculum,
  annualStructure,
  mapContext,
  KnowledgeGraph,
  emptyKnowledge,
  recordAttempt,
  skillState,
  generatePath,
  recommendPractice,
  validateContent,
  cacheKey,
  MemoryContentCache,
  generateLesson,
  GenerationQueue,
  retryTransient,
  CurriculumVersionManager,
  canonical,
  type Attempt,
} from "./index";
import {
  fixtureBook,
  fixtureCurriculum,
  fixtureLesson,
} from "./fixtures.test-data";
import { referenceGraph, practiceBank } from "./reference";
import { AdaptiveCurriculumEngine } from "./engine";
import { BrowserContentCache } from "./browser-cache";
const context = () =>
  mapContext(fixtureCurriculum(), fixtureBook, "fixture-topic-25", {
    language: "kk",
    model: "test-model-not-real",
    promptVersion: "test-prompt-v1",
  });
const now = "2026-10-20T12:00:00Z";
const attempt = (patch: Partial<Attempt> = {}): Attempt => ({
  id: "a",
  assessmentId: "exam-1",
  skillId: "locative",
  at: now,
  correct: true,
  difficulty: 3,
  errorType: null,
  independent: true,
  ...patch,
});
describe("deterministic registry, mapper and versions", () => {
  it("supports any known book without conflating number 25 between editions", () => {
    const other = { ...fixtureBook, id: "other-book" };
    const registry = new TextbookRegistry([fixtureBook, other]);
    expect(registry.get(other.id)).toMatchObject(other);
    expect(registry.search("SYNTHETIC", 11)).toHaveLength(2);
    expect(() => registry.get("missing")).toThrow();
    expect(() =>
      mapContext(fixtureCurriculum(), other, "fixture-topic-25", {
        language: "kk",
        model: "m",
        promptVersion: "1",
      }),
    ).toThrow();
  });
  it("constructs the year only from imported topics, including non-contiguous numbering", () => {
    const c = fixtureCurriculum();
    expect(
      annualStructure(c)
        .find((q) => q.quarter === 3)
        ?.sections[0].topics.map((t) => t.number),
    ).toEqual([17, 25, 26, 27]);
  });
  it("refuses duplicated IDs, mixed editions and missing objectives", () => {
    const c = fixtureCurriculum();
    expect(() =>
      parseCurriculum({ ...c, topics: [...c.topics, c.topics[0]] }),
    ).toThrow();
    expect(() =>
      parseCurriculum({ ...c, topics: [{ ...c.topics[0], bookId: "other" }] }),
    ).toThrow();
    expect(() => parseCurriculum({ ...c, objectives: [] })).toThrow();
  });
  it("requires real review metadata and does not upgrade extracted imports", () => {
    const c = fixtureCurriculum();
    expect(() =>
      parseCurriculum({ ...c, review: { ...c.review, reviewer: null } }),
    ).toThrow();
    const pending = {
      ...c,
      review: { status: "pending" as const, reviewer: null, at: null },
    };
    expect(() =>
      mapContext(pending, fixtureBook, c.topics[0].id, {
        language: "kk",
        model: "m",
        promptVersion: "1",
      }),
    ).toThrow();
  });
  it("versions are immutable and copy-isolated", () => {
    const manager = new CurriculumVersionManager(),
      c = fixtureCurriculum();
    manager.register(c);
    manager.register(c);
    expect(() => manager.register({ ...c, bookEdition: "changed" })).toThrow();
    const read = manager.get(c.id, c.version)!;
    read.bookEdition = "changed";
    expect(manager.get(c.id, c.version)?.bookEdition).toBe("test-edition");
  });
  it("base context excludes individual history and identifiers", () => {
    const c = mapContext(fixtureCurriculum(), fixtureBook, "fixture-topic-25", {
      language: "ru",
      model: "m",
      promptVersion: "1",
      gaps: ["locative"],
      knownSkills: ["affix-choice"],
    });
    expect(c.gaps).toEqual([]);
    expect(c.knownSkills).toEqual([]);
    expect(c.objectives[0].status).toBe("verified");
    expect(Object.keys(c)).not.toContain("studentId");
  });
});
describe("graph, student knowledge and practice", () => {
  const graph = new KnowledgeGraph(referenceGraph);
  it("topologically orders prerequisite closure", () =>
    expect(graph.prerequisites(["argument-writing"])).toEqual([
      "vowel-harmony",
      "affix-choice",
      "locative",
      "sentence",
      "argument-writing",
    ]));
  it("rejects required or recommended cycles and dangling references", () => {
    expect(
      () => new KnowledgeGraph([{ ...referenceGraph[0], required: ["x"] }]),
    ).toThrow();
    expect(
      () =>
        new KnowledgeGraph([
          { ...referenceGraph[0], recommended: ["vowel-harmony"] },
        ]),
    ).toThrow(/Cyclic/);
  });
  it("starts at 25 and leaves earlier evidence unknown, with future and earlier links", () => {
    const path = generatePath(
      fixtureCurriculum(),
      25,
      graph,
      emptyKnowledge,
      now,
    );
    expect(path.status).toBe("ready");
    expect(path.unlocked).toBe(true);
    expect(path.diagnostic).toContain("locative");
    expect(path.upcoming.map((t) => t.number)).toEqual([26, 27]);
    expect(emptyKnowledge.attempts).toHaveLength(0);
    expect(
      generatePath(fixtureCurriculum(), 99, graph, emptyKnowledge, now).status,
    ).toBe("topic-unverified");
  });
  it("does not infer mastery from self-report, one success or repeated same assessment", () => {
    let k = { ...emptyKnowledge, previouslyStudied: ["locative"] };
    expect(skillState(k, "locative", now).status).toBe("Previously Studied");
    for (let i = 0; i < 5; i++)
      k = recordAttempt(k, attempt({ id: String(i) }));
    expect(skillState(k, "locative", now).status).toBe("Developing");
    expect(skillState(k, "locative", now).independentAttempts).toBe(1);
  });
  it("needs independent successful attempts across days and meaningful difficulty", () => {
    let k = emptyKnowledge;
    for (let i = 0; i < 3; i++)
      k = recordAttempt(
        k,
        attempt({
          id: String(i),
          assessmentId: String(i),
          at: `2026-10-${17 + i}T12:00:00Z`,
        }),
      );
    expect(skillState(k, "locative", now).status).toBe("Demonstrated Mastery");
    expect(skillState(k, "locative", "2026-11-20T12:00:00Z").status).toBe(
      "Needs Review",
    );
    expect(
      skillState({ ...k, teacherReview: ["locative"] }, "locative", now).status,
    ).toBe("Needs Review");
  });
  it("ignores assisted attempts and duplicate event IDs; never erases on book change", () => {
    let k = recordAttempt(emptyKnowledge, attempt({ independent: false }));
    k = recordAttempt(k, attempt());
    expect(k.attempts).toHaveLength(1);
    expect(skillState(k, "locative", now).status).toBe("Unknown");
    const same = recordAttempt(emptyKnowledge, attempt());
    expect(
      generatePath(fixtureCurriculum(), 25, graph, same, now).unlocked,
    ).toBe(true);
    expect(skillState(same, "locative", now).status).toBe("Developing");
  });
  it("pinpoints a grammar error and links earlier topic 17, not the entire prior course", () => {
    const k = recordAttempt(
        emptyKnowledge,
        attempt({ correct: false, errorType: "locative-affix" }),
      ),
      p = generatePath(fixtureCurriculum(), 25, graph, k, now);
    expect(p.review.find((r) => r.id === "locative")?.earlierTopics).toEqual([
      "fixture-topic-17",
    ]);
    const r = recommendPractice(k, graph, ["locative"], practiceBank, now);
    expect(r[0].skillId).toBe("locative");
    expect(r[0].reason).toContain("errors");
    expect(r[0].items.every((i) => i.skillId === "locative")).toBe(true);
  });
});
describe("lesson contract, cache and bounded AI queue", () => {
  it("generates one original draft and reuses it for another learner without another AI call", async () => {
    const c = context(),
      ai = { generate: vi.fn(async () => ({ json: fixtureLesson(c) })) },
      cache = new MemoryContentCache();
    expect((await generateLesson(c, ai, cache)).status).toBe("generated-draft");
    expect((await generateLesson(c, ai, cache)).status).toBe("cached");
    expect(ai.generate).toHaveBeenCalledTimes(1);
    expect((await generateLesson(c, null, cache)).status).toBe("cached");
  });
  it("works deterministically with no model, never fabricating lessons", async () =>
    expect(
      (await generateLesson(context(), null, new MemoryContentCache())).status,
    ).toBe("ai-unavailable"));
  it("rejects changed objectives, topic, skill omissions, duplicates and wrong answers", () => {
    const c = context(),
      l = fixtureLesson(c);
    expect(() =>
      validateContent({ ...l, objectiveIds: ["invented"] }, c),
    ).toThrow();
    expect(() =>
      validateContent({ ...l, title: "invented topic" }, c),
    ).toThrow();
    expect(() =>
      validateContent({ ...l, tasks: l.tasks.slice(1) }, c),
    ).toThrow();
    expect(() =>
      validateContent(
        {
          ...l,
          tasks: l.tasks.map((t) => ({ ...t, choices: ["same", " SAME "] })),
        },
        c,
      ),
    ).toThrow();
    expect(() =>
      validateContent(
        {
          ...l,
          tasks: l.tasks.map((t) => ({ ...t, answers: ["not-in-choices"] })),
        },
        c,
      ),
    ).toThrow();
  });
  it("rejects empty explanations, self-approval, unsolicited sources and age-review claims", () => {
    const c = context(),
      l = fixtureLesson(c);
    expect(() =>
      validateContent({ ...l, methodologyStatus: "human-approved" }, c),
    ).toThrow();
    expect(() => validateContent({ ...l, ageReview: "passed" }, c)).toThrow();
    expect(() =>
      validateContent({ ...l, sourceUrls: ["https://evil.example/path"] }, c),
    ).toThrow();
    expect(() =>
      validateContent(
        { ...l, extraPractice: [{ ...l.extraPractice[0], explanation: " " }] },
        c,
      ),
    ).toThrow();
  });
  it("requires sequential difficulty and appropriate task difficulty bounds", () => {
    const c = context(),
      l = fixtureLesson(c);
    expect(() =>
      validateContent(
        {
          ...l,
          tasks: l.tasks.map((t, i) => ({ ...t, difficulty: i === 0 ? 4 : 2 })),
        },
        c,
      ),
    ).toThrow();
  });
  it("cache keys isolate edition/objective version/language/model/prompt and personal variants", async () => {
    const c = context(),
      base = await cacheKey(c);
    for (const patch of [
      { bookEdition: "other" },
      { curriculumVersion: "v2" },
      { explanationLanguage: "en" as const },
      { model: "other" },
      { promptVersion: "other" },
      { variant: "personal" as const, gaps: ["locative"] },
    ])
      expect(await cacheKey({ ...c, ...patch })).not.toBe(base);
    expect(canonical({ b: 2, a: 1 })).toBe(canonical({ a: 1, b: 2 }));
  });
  it("browser content survives storage reload, validates corruption and rejects personal shared entries", async () => {
    const storage = new Map<string, string>(),
      fake = {
        clear: () => storage.clear(),
        getItem: (k: string) => storage.get(k) ?? null,
        setItem: (k: string, v: string) => storage.set(k, v),
        removeItem: (k: string) => storage.delete(k),
        get length() {
          return storage.size;
        },
        key: (i: number) => [...storage.keys()][i] ?? null,
      } as Storage,
      c = context();
    const result = await generateLesson(
        c,
        { generate: async () => ({ json: fixtureLesson(c) }) },
        new MemoryContentCache(),
      ),
      entry = result.entry!;
    await new BrowserContentCache(fake).put(entry);
    expect(await new BrowserContentCache(fake).get(entry.key)).toMatchObject({
      key: entry.key,
    });
    storage.set("til-base-content-v1:" + entry.key, "not JSON");
    expect(await new BrowserContentCache(fake).get(entry.key)).toBeNull();
    await expect(
      new BrowserContentCache(fake).put({
        ...entry,
        context: { ...c, variant: "personal" },
      }),
    ).rejects.toThrow();
  });
  it("coalesces duplicate requests, limits concurrency and budget", async () => {
    const q = new GenerationQueue(1, 2),
      calls: string[] = [];
    const run = vi.fn(async () => {
      calls.push("x");
      return 7;
    });
    const [a, b] = await Promise.all([
      q.enqueue("same", run),
      q.enqueue("same", run),
    ]);
    expect([a, b]).toEqual([7, 7]);
    expect(run).toHaveBeenCalledTimes(1);
    await q.enqueue("next", run);
    await expect(q.enqueue("third", run)).rejects.toThrow(/budget/);
  });
  it("prefetches only two and retries transient errors once, not invalid content", async () => {
    const q = new GenerationQueue(1, 5),
      run = vi.fn(async () => 1);
    expect(
      await q.prefetch(
        [1, 2, 3, 4].map((i) => ({ key: String(i), task: run })),
      ),
    ).toHaveLength(2);
    expect(run).toHaveBeenCalledTimes(2);
    const flaky = vi
      .fn()
      .mockRejectedValueOnce(Error("transient"))
      .mockResolvedValue(1);
    expect(
      await retryTransient(
        flaky,
        () => true,
        async () => {},
      ),
    ).toBe(1);
    const invalid = vi.fn(async () => {
      throw Error("invalid");
    });
    await expect(
      retryTransient(
        invalid,
        () => false,
        async () => {},
      ),
    ).rejects.toThrow();
    expect(invalid).toHaveBeenCalledTimes(1);
  });
});

it("integrates registry → versioned route → AI context → validated reusable cache, without real AI claims", async () => {
  const versions = new CurriculumVersionManager();
  versions.register(fixtureCurriculum());
  const ai = {
    generate: vi.fn(async (input: { prompt: string }) => ({
      json: fixtureLesson(JSON.parse(input.prompt)),
    })),
  };
  const engine = new AdaptiveCurriculumEngine(
    new TextbookRegistry([fixtureBook]),
    versions,
    new KnowledgeGraph(referenceGraph),
    new MemoryContentCache(),
    new GenerationQueue(1, 3),
    ai,
  );
  const input = {
    curriculumId: "fixture-curriculum",
    version: "test-v1",
    bookId: fixtureBook.id,
    number: 25,
    knowledge: emptyKnowledge,
    now,
    language: "kk" as const,
    model: "test-only",
    promptVersion: "test-only",
  };
  expect((await engine.request(input)).status).toBe("generated-draft");
  expect((await engine.request(input)).status).toBe("cached");
  expect(await engine.prefetch(input, false)).toEqual([]);
  expect(await engine.prefetch(input, true)).toHaveLength(2);
  expect(ai.generate).toHaveBeenCalledTimes(3);
  expect((await engine.request(input)).status).toBe("cached");
});
