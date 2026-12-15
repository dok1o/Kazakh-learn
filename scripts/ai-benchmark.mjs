// Explicit opt-in real endpoint execution. No scores are inferred from response length/schema.
import { readFile, mkdir, writeFile } from "node:fs/promises";
import {
  createKazakhAI,
  scenarioRequest,
  validateScenarioOutput,
} from "../supabase/functions/_shared/kazakh-ai.mjs";
const cases = JSON.parse(
  await readFile(
    new URL("../src/data/ai/benchmark.json", import.meta.url),
    "utf8",
  ),
);
if (new Set(cases.map((c) => c.id)).size !== cases.length || cases.length < 100)
  throw Error("Benchmark validation failed");
if (!process.argv.includes("--run")) {
  console.log(
    `Validated ${cases.length} authored cases in ${new Set(cases.map((c) => c.category)).size} categories. No model was called. Use --run explicitly.`,
  );
  process.exit(0);
}
const ai = createKazakhAI({
  endpoint: process.env.KAZAKH_AI_BASE_URL,
  apiKey: process.env.KAZAKH_AI_API_KEY,
  model: process.env.KAZAKH_AI_MODEL,
  provider: process.env.KAZAKH_AI_PROVIDER,
});
const limitArg = process.argv.find((a) => a.startsWith("--limit="));
const limit = limitArg ? Number(limitArg.split("=")[1]) : cases.length;
if (!Number.isInteger(limit) || limit < 1 || limit > cases.length)
  throw Error("Invalid limit");
const results = [];
for (const c of cases.slice(0, limit)) {
  const start = performance.now();
  try {
    const r = await ai.generate(scenarioRequest(c.scenario, c.prompt));
    results.push({
      id: c.id,
      category: c.category,
      status: "response",
      schemaValid: validateScenarioOutput(r.json),
      durationMs: Math.round(performance.now() - start),
      output: r.json,
      expertScore: null,
      expertStatus: "pending",
    });
  } catch (e) {
    results.push({
      id: c.id,
      category: c.category,
      status: "error",
      error: e.code ?? "unknown",
      durationMs: Math.round(performance.now() - start),
      expertScore: null,
      expertStatus: "pending",
    });
  }
}
const run = {
  startedAt: new Date().toISOString(),
  provider: process.env.KAZAKH_AI_PROVIDER,
  model: process.env.KAZAKH_AI_MODEL,
  parameters: { temperature: 0.2, maxTokens: 2000 },
  results,
};
const dir = new URL("../.cache/ai-benchmark/", import.meta.url);
await mkdir(dir, { recursive: true });
await writeFile(
  new URL("results.json", dir),
  JSON.stringify(run, null, 2) + "\n",
);
await writeFile(
  new URL("results.csv", dir),
  "id,category,status,schemaValid,durationMs,expertScore\n" +
    results
      .map((r) =>
        [
          r.id,
          r.category,
          r.status,
          r.schemaValid ?? "",
          r.durationMs,
          "",
        ].join(","),
      )
      .join("\n") +
    "\n",
);
// Standalone actual-results view; textContent prevents rendering model HTML.
await writeFile(
  new URL("report.html", dir),
  '<!doctype html><meta charset="utf-8"><title>AI benchmark actual run</title><h1>Actual responses; expert scores pending</h1><p>No linguistic or cultural quality score has been assigned.</p><pre id="data"></pre><script>document.getElementById("data").textContent=' +
    JSON.stringify(JSON.stringify(run, null, 2)).replaceAll("<", "\\u003c") +
    ";</script>",
);
console.log(
  `Recorded ${results.length} real attempts under .cache/ai-benchmark (ignored). No quality metrics invented.`,
);
