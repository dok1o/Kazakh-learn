import { expect, it } from "vitest";
import { inspectPublicConfig } from "./public-config";
const env = {
  NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_synthetic",
};
it("keeps local mode independent and rejects incomplete/bad configuration without throwing", () => {
  expect(inspectPublicConfig({}).mode).toBe("local");
  for (const e of [
    { NEXT_PUBLIC_SUPABASE_URL: env.NEXT_PUBLIC_SUPABASE_URL },
    { NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "key" },
    { ...env, NEXT_PUBLIC_SUPABASE_URL: "bad" },
  ])
    expect(inspectPublicConfig(e).mode).toBe("invalid");
});
it("accepts blank preferred name with configured legacy anon key", () => {
  const result = inspectPublicConfig({
    ...env,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "  ",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "legacy-synthetic",
  });
  expect(result.client?.key).toBe("legacy-synthetic");
  expect(result.mode).toBe("connected-configured");
});
it("rejects non-origin and insecure remote URLs, allowing explicit local development only", () => {
  for (const url of [
    "http://project.supabase.co",
    "https://user:secret@project.supabase.co",
    "https://project.supabase.co?x=secret",
    "https://project.supabase.co/path",
    "javascript:alert(1)",
  ])
    expect(
      inspectPublicConfig({ ...env, NEXT_PUBLIC_SUPABASE_URL: url }).client,
    ).toBeNull();
  expect(
    inspectPublicConfig(
      { ...env, NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321" },
      true,
    ).client,
  ).not.toBeNull();
  expect(
    inspectPublicConfig({
      ...env,
      NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
    }).client,
  ).toBeNull();
});
it("blocks secret keys and privileged JWT roles without reflecting the credential in diagnostic codes", () => {
  const secret = "sb_secret_synthetic-never-real";
  const result = inspectPublicConfig({
    ...env,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: secret,
  });
  expect(result.client).toBeNull();
  expect(JSON.stringify(result)).not.toContain(secret);
  for (const role of ["service_role", "authenticated", "supabase_admin"]) {
    const jwt = `eyJhbGciOiJIUzI1NiJ9.${btoa(JSON.stringify({ role }))}.signature`;
    expect(
      inspectPublicConfig({ ...env, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: jwt })
        .issues,
    ).toContain("non-anon-jwt-in-public-config");
  }
  const anon = `eyJhbGciOiJIUzI1NiJ9.${btoa(JSON.stringify({ role: "anon" }))}.signature`;
  expect(
    inspectPublicConfig({ ...env, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: anon })
      .mode,
  ).toBe("connected-configured");
  // Shape validation only: the public checker does not verify JWT signatures or contact Supabase.
});

it("safe doctor fails before build for exposed server credentials without printing values", async () => {
  const { spawnSync } = await import("node:child_process");
  for (const bad of [
    { NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY: "SYNTHETIC-DO-NOT-ECHO" },
    {
      ...env,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_secret_SYNTHETIC-DO-NOT-ECHO",
    },
  ]) {
    const p = spawnSync(
      process.execPath,
      ["--experimental-strip-types", "scripts/doctor.mjs"],
      {
        cwd: process.cwd(),
        encoding: "utf8",
        env: { NODE_ENV: "test", PATH: process.env.PATH, ...bad },
      },
    );
    expect(p.status).toBe(1);
    expect(p.stdout + p.stderr).not.toContain("SYNTHETIC-DO-NOT-ECHO");
    expect(p.stdout).not.toContain("project.supabase.co");
  }
});
