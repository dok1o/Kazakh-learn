export interface PublicEnvironment {
  NEXT_PUBLIC_SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY?: string;
}
/** Only safe diagnostic codes are returned. Never return key material in an error. */
export function inspectPublicConfig(
  env: PublicEnvironment,
  allowLocal = false,
) {
  const rawUrl = env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  // An intentionally blank preferred variable must not mask a legacy anon key.
  const key =
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    "";
  const issues: string[] = [];
  if (!rawUrl && !key) return { mode: "local" as const, issues, client: null };
  if (!rawUrl || !key) issues.push("incomplete-public-backend-pair");
  let url: URL | null = null;
  try {
    url = new URL(rawUrl);
  } catch {
    issues.push("invalid-backend-url");
  }
  if (url) {
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (
      url.protocol !== "https:" &&
      !(allowLocal && local && url.protocol === "http:")
    )
      issues.push("backend-requires-https");
    if (
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      url.pathname !== "/"
    )
      issues.push("backend-url-must-be-origin");
  }
  if (key.startsWith("sb_secret_"))
    issues.push("privileged-key-in-public-config");
  if (key.startsWith("eyJ")) {
    try {
      const payload = JSON.parse(
        atob(key.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
      );
      if (payload.role !== "anon") issues.push("non-anon-jwt-in-public-config");
    } catch {
      issues.push("invalid-public-jwt");
    }
  }
  return {
    mode: issues.length
      ? ("invalid" as const)
      : ("connected-configured" as const),
    issues,
    client: issues.length || !url ? null : { url: url.origin, key },
  };
}
