// Read-only real staging probes. No proxies, diagnostic endpoints or secret output.
import { mkdir, writeFile } from "node:fs/promises";
const origin = process.env.TIL_STAGING_URL;
const backend = process.env.TIL_STAGING_SUPABASE_URL;
if (
  !origin ||
  new URL(origin).hostname.indexOf("til-staging-synthetic-") !== 0 ||
  backend !== "https://mffvrgbwszdyasiumrso.supabase.co"
)
  throw Error("Only pinned synthetic staging is permitted");
const results = [];
async function check(name, operation) {
  try {
    results.push({ name, ...(await operation()) });
  } catch {
    results.push({
      name,
      passed: false,
      reason: "network-or-assertion-failure",
    });
  }
}
await check("Supabase Auth reachable with public key", async () => {
  const r = await fetch(`${backend}/auth/v1/health`, {
    headers: { apikey: process.env.TIL_STAGING_PUBLISHABLE_KEY },
    signal: AbortSignal.timeout(20000),
  });
  return { passed: r.ok, status: r.status };
});
await check("Preview protection / authorized access", async () => {
  const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
  const r = await fetch(origin, {
    headers: bypass ? { "x-vercel-protection-bypass": bypass } : {},
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
  });
  const html = await r.text();
  return {
    passed: r.ok && html.includes("TIL"),
    status: r.status,
    automationCredentialPresent: !!bypass,
    reason: r.ok ? "response-inspected" : "protection-or-http-failure",
  };
});
for (const slug of ["generate-lesson", "curriculum-lesson", "delete-account"]) {
  await check(`${slug}: exact-origin CORS preflight`, async () => {
    const r = await fetch(`${backend}/functions/v1/${slug}`, {
      method: "OPTIONS",
      headers: { Origin: origin, "Access-Control-Request-Method": "POST" },
      signal: AbortSignal.timeout(20000),
    });
    return {
      passed: r.ok && r.headers.get("access-control-allow-origin") === origin,
      status: r.status,
    };
  });

  await check(`${slug}: unauthenticated request rejected`, async () => {
    const r = await fetch(`${backend}/functions/v1/${slug}`, {
      method: "POST",
      headers: {
        apikey: process.env.TIL_STAGING_PUBLISHABLE_KEY,
        Origin: origin,
        "Content-Type": "application/json",
      },
      body: "{}",
      signal: AbortSignal.timeout(20000),
    });
    return { passed: r.status === 401, status: r.status };
  });
}
await mkdir(".cache/staging-results", { recursive: true });
await writeFile(
  ".cache/staging-results/public-probe.json",
  JSON.stringify({ commit: process.env.GITHUB_SHA ?? null, results }, null, 2),
);
console.log(JSON.stringify(results));
console.log("::notice title=Staging public probes::" + JSON.stringify(results));
if (results.some((r) => !r.passed)) process.exitCode = 1;
