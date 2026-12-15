import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { cors, limitedJson } from "../_shared/http.ts";
import { createKazakhAI } from "../_shared/kazakh-ai.mjs";
import { parseCurriculum } from "../_shared/curriculum/parser.ts";
import { mapContext } from "../_shared/curriculum/mapper.ts";
import { cacheKey, MemoryContentCache } from "../_shared/curriculum/cache.ts";
import { generateLesson } from "../_shared/curriculum/generator.ts";
import { validateContent } from "../_shared/curriculum/validator.ts";
import { contextSchema } from "../_shared/curriculum/schema.ts";
import books from "../../../src/data/education/textbooks.json" with { type: "json" };
const inputSchema = z
  .object({
    curriculumId: z.string().min(1).max(200),
    version: z.string().min(1).max(100),
    topicId: z.string().min(1).max(200),
    language: z.enum(["kk", "ru", "en"]),
  })
  .strict();
Deno.serve(async (req) => {
  let headers: HeadersInit;
  try {
    headers = cors(req);
  } catch {
    return new Response("Forbidden", { status: 403 });
  }
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST")
    return new Response("Method not allowed", { status: 405, headers });
  const reply = (data: object, status = 200) =>
    Response.json(data, { status, headers });
  try {
    const token = req.headers.get("Authorization");
    if (!token) return reply({ error: "sign-in-required" }, 401);
    const url = Deno.env.get("SUPABASE_URL")!,
      anon = Deno.env.get("SUPABASE_ANON_KEY")!;
    const client = createClient(url, anon, {
      global: { headers: { Authorization: token } },
      auth: { persistSession: false },
    });
    const {
      data: { user },
      error: authError,
    } = await client.auth.getUser();
    if (authError || !user) return reply({ error: "invalid-session" }, 401);
    const input = inputSchema.parse(await limitedJson(req, 4000));
    const { data: row, error: sourceError } = await client
      .from("curriculum_publications")
      .select("payload")
      .eq("id", input.curriculumId)
      .eq("version", input.version)
      .maybeSingle();
    if (sourceError || !row)
      return reply({ error: "verified-curriculum-unavailable" }, 409);
    const c = parseCurriculum(row.payload);
    if (c.id !== input.curriculumId || c.version !== input.version)
      return reply({ error: "publication-mismatch" }, 409);
    const book = books.find((b) => b.id === c.bookId);
    if (!book) return reply({ error: "unknown-book" }, 409);
    const model = Deno.env.get("KAZAKH_AI_MODEL");
    if (!model) return reply({ error: "ai-not-configured" }, 503);
    const context = mapContext(c, book, input.topicId, {
        language: input.language,
        model,
        promptVersion: "til-curriculum-v1",
      }),
      key = await cacheKey(context);
    const { data: existing } = await client
      .from("curriculum_content")
      .select("lesson,review_status")
      .eq("cache_key", key)
      .maybeSingle();
    if (existing && existing.review_status !== "rejected") {
      validateContent(existing.lesson, context);
      return reply({ status: "cached", key, context, ...existing });
    }
    const { data: isTeacher } = await client.rpc("is_teacher");
    if (!isTeacher)
      return reply({ error: "lesson-not-yet-approved", key }, 409);
    // Default OFF: operator must explicitly enable generation after setting model, budget and data residency policies.
    if (Deno.env.get("CURRICULUM_GENERATION_ENABLED") !== "true")
      return reply({ error: "generation-disabled", key }, 503);
    const ai = createKazakhAI({
      endpoint: Deno.env.get("KAZAKH_AI_BASE_URL"),
      apiKey: Deno.env.get("KAZAKH_AI_API_KEY"),
      model,
      provider: Deno.env.get("KAZAKH_AI_PROVIDER"),
    });
    const admin = createClient(
      url,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } },
    );
    const { error: enqueueError } = await admin.rpc("enqueue_curriculum_job", {
      p_key: key,
      p_user: user.id,
      p_context: context,
    });
    if (enqueueError)
      return reply({ error: "generation-budget-or-role-limit" }, 429);
    const { data: job, error: claimError } = await admin.rpc(
      "claim_curriculum_job",
    );
    if (claimError || !job) return reply({ status: "queued", key }, 202);
    try {
      const checked = contextSchema.parse(job.context);
      // Re-derive trusted context for this lease; stale/unpublished contexts cannot be generated.
      const { data: pub } = await admin
        .from("curriculum_publications")
        .select("payload")
        .eq("id", checked.curriculumId)
        .eq("version", checked.curriculumVersion)
        .single();
      if (!pub) throw Error("unpublished-context");
      const pc = parseCurriculum(pub.payload),
        pb = books.find((b) => b.id === pc.bookId);
      if (!pb) throw Error("unknown-book");
      const authoritative = mapContext(pc, pb, checked.topicId, {
        language: checked.explanationLanguage,
        model,
        promptVersion: "til-curriculum-v1",
      });
      if ((await cacheKey(authoritative)) !== job.key)
        throw Error("context-changed");
      const generated = await generateLesson(
        authoritative,
        {
          generate: async (input) => ({
            json: (await ai.generate(input)).json,
          }),
        },
        new MemoryContentCache(),
      );
      if (!generated.entry) throw Error("ai-unavailable");
      const { data: finished, error: finishError } = await admin.rpc(
        "finish_curriculum_job",
        {
          p_key: job.key,
          p_lease: job.lease,
          p_lesson: generated.entry.lesson,
          p_error: null,
        },
      );
      if (finishError || !finished)
        return reply({ status: "queued", key }, 202);
      return job.key === key
        ? reply({
            status: "generated-draft",
            key,
            context: authoritative,
            lesson: generated.entry.lesson,
            review_status: "pending-review",
          })
        : reply({ status: "queued", key }, 202);
    } catch (e) {
      const code =
        e && typeof e === "object" && "code" in e ? String(e.code) : "";
      await admin.rpc("finish_curriculum_job", {
        p_key: job.key,
        p_lease: job.lease,
        p_lesson: null,
        p_error: [
          "transport-or-timeout",
          "rate-limit",
          "provider-unavailable",
        ].includes(code)
          ? "transient"
          : "generation-or-validation-failed",
      });
      return reply({ error: "generation-or-validation-failed", key }, 502);
    }
  } catch {
    return reply({ error: "invalid-request-or-unavailable-context" }, 400);
  }
});
