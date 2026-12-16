import { cors, limitedJson } from "./http.ts";
function assert(value: unknown, message: string) {
  if (!value) throw new Error(message);
}
async function rejects(fn: () => unknown, text: string) {
  try {
    await fn();
  } catch (e) {
    assert(String(e).includes(text), `Expected ${text}: ${e}`);
    return;
  }
  throw new Error(`Expected rejection: ${text}`);
}
Deno.test("CORS uses exact explicit origins and rejects lookalikes and missing origins", async () => {
  const old = Deno.env.get("ALLOWED_ORIGINS");
  try {
    Deno.env.set(
      "ALLOWED_ORIGINS",
      " https://synthetic.invalid ,https://other.invalid",
    );
    const h = new Headers(
      cors(
        new Request("https://edge.invalid", {
          headers: { origin: "https://synthetic.invalid" },
        }),
      ),
    );
    assert(
      h.get("access-control-allow-origin") === "https://synthetic.invalid",
      "Exact origin",
    );
    assert(h.get("vary") === "Origin", "Cache separation");
    for (
      const origin of [
        "https://synthetic.invalid.evil.invalid",
        "null",
        "http://synthetic.invalid",
        "",
      ]
    ) {
      await rejects(
        () =>
          cors(new Request("https://edge.invalid", { headers: { origin } })),
        "Origin not allowed",
      );
    }
  } finally {
    if (old === undefined) Deno.env.delete("ALLOWED_ORIGINS");
    else Deno.env.set("ALLOWED_ORIGINS", old);
  }
});
Deno.test("JSON limiter enforces UTF8 byte count, malformed input, missing bodies and streamed limits", async () => {
  const req = (body: string) =>
    new Request("https://edge.invalid", { method: "POST", body });
  const input = JSON.stringify({ text: "Қазақ" });
  const size = new TextEncoder().encode(input).byteLength;
  assert(
    (await limitedJson(req(input), size)).text === "Қазақ",
    "Valid Kazakh input",
  );
  await rejects(() => limitedJson(req(input), size - 1), "Request too large");
  await rejects(
    () => limitedJson(new Request("https://edge.invalid"), 100),
    "Missing body",
  );
  await rejects(() => limitedJson(req("{"), 100), "SyntaxError");
  let cancelled = false;
  const stream = new ReadableStream({
    pull(c) {
      c.enqueue(new Uint8Array(9));
    },
    cancel() {
      cancelled = true;
    },
  });
  await rejects(
    () =>
      limitedJson(
        new Request("https://edge.invalid", { method: "POST", body: stream }),
        16,
      ),
    "Request too large",
  );
  assert(cancelled, "Oversized reader cancelled");
});
