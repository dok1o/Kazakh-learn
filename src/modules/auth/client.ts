import { createClient } from "@supabase/supabase-js";
import { inspectPublicConfig } from "@/lib/public-config";
// Explicit references are required for Next's build-time public env replacement.
const configuration = inspectPublicConfig({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
}, process.env.NODE_ENV === "development");
export const publicConfigurationStatus = {mode: configuration.mode, issues: configuration.issues};
export const supabase = configuration.client
  ? createClient(configuration.client.url, configuration.client.key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "pkce",
      },
    })
  : null;
export function redirectUrl() {
  return `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/`;
}
