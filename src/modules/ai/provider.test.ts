import { describe, it, expect } from "vitest";
import {
  createKazakhAI,
  scenarioIds,
  scenarioRequest,
  validateScenarioOutput,
} from "../../../supabase/functions/_shared/kazakh-ai.mjs";
import benchmark from "@/data/ai/benchmark.json";
const config = {
  endpoint: "https://approved.example/generate",
  apiKey: "synthetic-test-only",
  model: "owner-model",
  provider: "openai-compatible",
};
describe("Kazakh-Native adapter (transport fixtures, not model quality)", () => {
  it("has no silent default provider and disallows insecure endpoints", () => {
    expect(() => createKazakhAI({ ...config, provider: "" })).toThrow(
      "not-configured",
    );
    expect(() =>
      createKazakhAI({ ...config, endpoint: "http://example.test" }),
    ).toThrow("https-required");
  });
  it("sends configured model and schema; parses original output", async () => {
    let sent: any;
    const ai = createKazakhAI(config, async (_url: unknown, init: any) => {
      sent = JSON.parse(init.body);
      return Response.json({
        choices: [
          {
            message: {
              content: '{"answer":"Сәлем","caveats":[],"reviewRequired":true}',
            },
          },
        ],
      });
    });
    const r = await ai.generate(scenarioRequest("grammar", "Түсіндір"));
    expect(sent.model).toBe("owner-model");
    expect(sent.response_format.type).toBe("json_object");
    expect(validateScenarioOutput(r.json)).toBe(true);
  });
  it("supports explicit REST contract", async () => {
    const ai = createKazakhAI({ ...config, provider: "rest" }, async () =>
      Response.json({ output: "Түпнұсқа жауап" }),
    );
    expect((await ai.generate({ system: "safe", prompt: "Сұрақ" })).text).toBe(
      "Түпнұсқа жауап",
    );
  });
  it("does not leak upstream errors or credentials", async () => {
    const ai = createKazakhAI(
      config,
      async () => new Response("secret upstream text", { status: 429 }),
    );
    await expect(
      ai.generate({ system: "safe", prompt: "Сұрақ" }),
    ).rejects.toThrow("rate-limit");
  });
  it("bounds response before buffering and rejects malformed output", async () => {
    const ai = createKazakhAI(
      config,
      async () => new Response("x".repeat(350001)),
    );
    await expect(
      ai.generate({ system: "safe", prompt: "Сұрақ" }),
    ).rejects.toThrow("output-limit");
    const malformed = createKazakhAI(config, async () =>
      Response.json({ choices: [] }),
    );
    await expect(
      malformed.generate({ system: "safe", prompt: "Сұрақ" }),
    ).rejects.toThrow("invalid-output");
  });
  it("forwards cancellation and forbids unsupported scenarios", async () => {
    const controller = new AbortController();
    controller.abort();
    const ai = createKazakhAI(config, async (_url: unknown, init: any) => {
      init.signal.throwIfAborted();
      return Response.json({});
    });
    await expect(
      ai.generate({
        system: "safe",
        prompt: "Сұрақ",
        signal: controller.signal,
      }),
    ).rejects.toThrow("cancelled");
    expect(() => scenarioRequest("unknown", "x")).toThrow("unknown-scenario");
  });
  it.each(scenarioIds)("scenario %s always requires qualified review", (id) => {
    expect(
      scenarioRequest(id, "Сұрақ").schema.properties.reviewRequired.const,
    ).toBe(true);
    expect(
      validateScenarioOutput({
        answer: "Жауап",
        caveats: [],
        reviewRequired: false,
      }),
    ).toBe(false);
  });
  it("contains 104 unique original prompts across 13 categories; no fake expert status", () => {
    expect(benchmark).toHaveLength(104);
    expect(new Set(benchmark.map((c) => c.id)).size).toBe(104);
    expect(new Set(benchmark.map((c) => c.prompt)).size).toBe(104);
    expect(new Set(benchmark.map((c) => c.category)).size).toBe(13);
    expect(benchmark.every((c) => c.expertStatus === "pending")).toBe(true);
  });
});
