import { existsSync } from "node:fs";
const flags = {
  node22: Number(process.versions.node.split(".")[0]) >= 22,
  dependencies: existsSync("node_modules"),
  staticExport: existsSync("out/index.html"),
  publicUrlPresent: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
  publicKeyPresent: !!(
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ),
  aiConfigured: [
    "KAZAKH_AI_BASE_URL",
    "KAZAKH_AI_API_KEY",
    "KAZAKH_AI_MODEL",
    "KAZAKH_AI_PROVIDER",
  ].every((k) => !!process.env[k]),
};
const forbidden = Object.keys(process.env).filter(
  (k) =>
    k.startsWith("NEXT_PUBLIC_") &&
    /SERVICE_ROLE|SECRET|AI_API_KEY|PASSWORD/.test(k),
);
console.log(
  JSON.stringify(
    {
      checks: flags,
      forbiddenPublicVariableNames: forbidden,
      networkTested: false,
      note: "Presence checks only; no values, URLs, tokens or IDs are printed. Does not prove cloud readiness.",
    },
    null,
    2,
  ),
);
if (forbidden.length) process.exitCode = 1;
