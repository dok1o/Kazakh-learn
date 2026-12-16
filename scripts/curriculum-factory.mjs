import {
  readFile,
  writeFile,
  mkdir,
  appendFile,
  rename,
} from "node:fs/promises";
import { resolve } from "node:path";
import {
  createFoundationLesson,
  foundationReviewMarkdown,
  confirmedTopicSpecs,
  topicSpecSchema,
  createFactoryLesson,
  factoryLessonSchema,
  factoryInputFingerprint,
  FACTORY_VERSION,
  programUnitLessonIds,
} from "../src/modules/curriculum-engine/lesson-factory.ts";
import {
  knowledgeBase,
  knowledgeGraph,
} from "../src/modules/curriculum-engine/knowledge-base.ts";
import { programUnitQuarters } from "../src/modules/curriculum-engine/program-packs.ts";
import { exerciseBank } from "../src/modules/curriculum-engine/exercise-bank.ts";
const command = process.argv[2];
const args = process.argv.slice(3);
function option(name) {
  const i = args.indexOf("--" + name);
  if (i >= 0 && !args[i + 1]?.startsWith("--")) return args[i + 1];
}
const dir = resolve(option("out") ?? ".cache/curriculum-factory");
await mkdir(dir, { recursive: true });
const read = async (path, fallback) => {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return fallback;
    throw e;
  }
};
const atomic = async (path, value) => {
  await writeFile(path + ".tmp", JSON.stringify(value, null, 2) + "\n");
  await rename(path + ".tmp", path);
};
try {
  const imported = await read(dir + "/topics.json", []);
  let topics = [...confirmedTopicSpecs, ...imported];
  const seenIds = new Set();
  topics = topics.filter((t) => {
    if (seenIds.has(t.id)) return false;
    seenIds.add(t.id);
    return true;
  });
  for (const [name, predicate] of [
    ["book", (t) => t.bookId === option("book")],
    ["grade", (t) => t.grade === Number(option("grade"))],
    ["subject", (t) => t.subject === option("subject")],
    [
      "quarter",
      (t) =>
        t.quarter === Number(option("quarter")) ||
        Object.entries(programUnitLessonIds).some(
          ([unit, id]) =>
            id === t.id &&
            programUnitQuarters[unit] === Number(option("quarter")),
        ),
    ],
  ])
    if (option(name)) topics = topics.filter(predicate);
  if (option("max-ai") && Number(option("max-ai")) !== 0)
    throw Error(
      "CLI AI transport is not connected. No API calls made; use --max-ai 0. Existing authenticated server AI path remains separate.",
    );
  if (option("kind") === "foundation") {
    if (["book", "grade", "quarter", "subject"].some((k) => option(k)))
      throw Error(
        "Foundation units have no verified school-grade/book mapping; those filters cannot be used.",
      );
    const ids = knowledgeBase
      .filter((u) =>
        exerciseBank.some(
          (q) => q.knowledgeId === u.id && q.type !== "comprehension",
        ),
      )
      .map((u) => u.id);
    const path = dir + "/foundations.json";
    const prior = await read(path, []);
    if (command === "generate") {
      const cache = new Map(prior.map((l) => [l.unit.id, l]));
      let assembled = 0,
        hits = 0;
      for (const id of ids) {
        const lesson = createFoundationLesson(id);
        if (
          !args.includes("--refresh") &&
          JSON.stringify(cache.get(id)) === JSON.stringify(lesson)
        )
          hits++;
        else {
          cache.set(id, lesson);
          assembled++;
          await atomic(path, [...cache.values()]);
        }
      }
      if (option("review-export")) {
        const reviewDir = resolve(option("review-export"));
        await mkdir(reviewDir, { recursive: true });
        for (const id of ids)
          await writeFile(
            resolve(reviewDir, `${id}.md`),
            foundationReviewMarkdown(id),
            "utf8",
          );
      }
      if (option("export"))
        await atomic(
          resolve(option("export")),
          ids.map((id) => cache.get(id)),
        );
      console.log(
        JSON.stringify({
          kind: "foundation",
          selected: ids.length,
          assembled,
          cacheHits: hits,
          aiRequests: 0,
          humanApproved: 0,
          originalNarrativePassages: 0,
        }),
      );
    } else if (command === "validate") {
      if (prior.length !== ids.length)
        throw Error("Foundation cache is incomplete");
      if (new Set(prior.map((l) => l.unit.id)).size !== prior.length)
        throw Error("Duplicate foundation units");
      for (const l of prior)
        if (
          JSON.stringify(l) !==
          JSON.stringify(createFoundationLesson(l.unit.id))
        )
          throw Error("Stale foundation " + l.id);
      console.log(
        `${prior.length} valid compact foundation lessons; not full textbook lessons or independently approved materials.`,
      );
    } else throw Error("Use generate or validate --kind foundation");
  } else if (command === "import") {
    if (!option("input"))
      throw Error(
        "Use --input authorized-topic-specs.json. Private uploads must remain in ignored output directory.",
      );
    const raw = await read(option("input"), null);
    const rows = Array.isArray(raw) ? raw : [raw];
    const parsed = rows.map((row) => topicSpecSchema.parse(row));
    if (new Set(parsed.map((t) => t.id)).size !== parsed.length)
      throw Error("Duplicate topic IDs in input");
    for (const t of parsed)
      if (
        !["private", "teacher"].includes(t.origin) &&
        !confirmedTopicSpecs.some(
          (s) => JSON.stringify(s) === JSON.stringify(t),
        )
      )
        throw Error(
          "New textbook structures require source/edition review before promotion. Use private/teacher origin for personal imports.",
        );
    const byId = new Map(imported.map((t) => [t.id, t]));
    for (const t of parsed) byId.set(t.id, t);
    await atomic(dir + "/topics.json", [...byId.values()]);
    console.log(
      `${parsed.length} candidate topics imported privately; not auto-published.`,
    );
  } else if (command === "map") {
    const mapped = topics.map((t) => ({
      topicId: t.id,
      knowledgeIds: t.knowledgeIds,
      orderedDependencies: knowledgeGraph.prerequisites([
        ...t.knowledgeIds,
        ...t.prerequisites,
      ]),
      objectiveIds: t.objectiveIds,
      status: "editorial-pending-review",
    }));
    await atomic(dir + "/mapping.json", mapped);
    console.log(`${mapped.length} mappings saved`);
  } else if (command === "generate") {
    const prior = await read(dir + "/lessons.json", []),
      cache = new Map(prior.map((l) => [l.topic.id, l]));
    let generated = 0,
      hits = 0,
      failed = 0;
    for (const topic of topics) {
      try {
        const hit = cache.get(topic.id);
        if (
          hit &&
          hit.fingerprint === factoryInputFingerprint(topic) &&
          !args.includes("--refresh")
        ) {
          factoryLessonSchema.parse(hit);
          hits++;
          continue;
        }
        const lesson = createFactoryLesson(topic);
        cache.set(topic.id, lesson);
        generated++;
        // Checkpoint each topic; interruption cannot discard previous valid lessons.
        await atomic(dir + "/lessons.json", [...cache.values()]);
      } catch (e) {
        failed++;
        await appendFile(
          dir + "/errors.jsonl",
          JSON.stringify({
            topicId: topic.id,
            stage: "generate",
            error: e.message,
          }) + "\n",
        );
      }
    }
    const result = {
      version: FACTORY_VERSION,
      selected: topics.length,
      assembled: generated,
      cacheHits: hits,
      failed,
      aiRequests: 0,
      distinctOriginalPassages: new Set(
        [...cache.values()].map((l) => l.base.text),
      ).size,
      humanApproved: 0,
    };
    console.log(JSON.stringify(result, null, 2));
    if (option("export")) {
      if (topics.some((t) => ["private", "teacher"].includes(t.origin)))
        throw Error(
          "Private/teacher topics cannot be exported to a shared artifact automatically",
        );
      await atomic(
        resolve(option("export")),
        [...cache.values()].filter((l) =>
          topics.some((t) => t.id === l.topic.id),
        ),
      );
    }
    if (failed) process.exitCode = 1;
  } else if (command === "validate") {
    const lessons = await read(dir + "/lessons.json", []);
    if (!lessons.length)
      throw Error("No generated material: run curriculum:generate first");
    const passages = new Set();
    for (const l of lessons) {
      factoryLessonSchema.parse(l);
      const rebuilt = createFactoryLesson(l.topic);
      if (JSON.stringify(rebuilt) !== JSON.stringify(l))
        throw Error("Stale or modified material: " + l.topic.id);
      if (passages.has(l.base.text))
        throw Error("Duplicate original passage: " + l.topic.id);
      passages.add(l.base.text);
    }
    for (const t of exerciseBank) {
      if (
        !t.choices.includes(t.answer) ||
        new Set(t.choices).size !== t.choices.length
      )
        throw Error("Invalid task: " + t.id);
    }
    console.log(
      `${lessons.length} structurally valid lessons; ${exerciseBank.length} prompt/answer-distinct tasks. Semantic, age and methodology review still pending.`,
    );
  } else if (command === "coverage") {
    const lessons = await read(dir + "/lessons.json", []);
    const books = await read("src/data/education/textbooks.json", []);
    const result = {
      catalogueRecords: books.length,
      confirmedTopicSpecs: confirmedTopicSpecs.length,
      textbookTopics: confirmedTopicSpecs.filter((t) => t.origin === "textbook")
        .length,
      programSectionsWithLessons: Object.keys(programUnitLessonIds).length,
      generatedLessons: lessons.length,
      distinctPassages: new Set(lessons.map((l) => l.base.text)).size,
      classes: [...new Set(lessons.map((l) => l.topic.grade))],
      knowledgeUnits: knowledgeBase.length,
      compactFoundationLessons: knowledgeBase.filter((u) =>
        exerciseBank.some(
          (q) => q.knowledgeId === u.id && q.type !== "comprehension",
        ),
      ).length,
      categories: [...new Set(knowledgeBase.map((u) => u.category))],
      exercisePromptAnswerPairs: exerciseBank.length,
      exerciseTypes: [...new Set(exerciseBank.map((t) => t.type))],
      fullYearRoutes: 0,
      humanApproved: 0,
      aiRequests: 0,
      audioRecordings: 0,
    };
    await atomic(dir + "/coverage.json", result);
    console.log(JSON.stringify(result, null, 2));
  } else
    throw Error(
      "Commands: import --input FILE | map | generate [--book ID|--grade N|--subject TEXT|--quarter N|--refresh|--export FILE] | validate | coverage",
    );
} catch (error) {
  await appendFile(
    dir + "/errors.jsonl",
    JSON.stringify({ stage: command, error: error.message }) + "\n",
  );
  console.error(error.message);
  process.exitCode = 1;
}
