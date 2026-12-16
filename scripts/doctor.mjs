import { inspectPublicConfig } from "../src/lib/public-config.ts";
import { existsSync } from "node:fs";
const configuration = inspectPublicConfig(
  process.env,
  process.env.NODE_ENV === "development" ||
    process.argv.includes("--development"),
);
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
    (/SERVICE_ROLE|SECRET|TOKEN|API_KEY|PASSWORD|CREDENTIAL|PRIVATE/.test(k) ||
      (/KEY/.test(k) &&
        ![
          "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
          "NEXT_PUBLIC_SUPABASE_ANON_KEY",
        ].includes(k))),
);
console.log(
  JSON.stringify(
    {
      checks: flags,
      publicConfiguration: {
        mode: configuration.mode,
        issues: configuration.issues,
      },
      forbiddenPublicVariableNames: forbidden,
      networkTested: false,
      note: "Configuration shape and presence checks only; no values, URLs, tokens or IDs are printed. Does not prove cloud readiness.",
    },
    null,
    2,
  ),
);
if (forbidden.length || configuration.issues.length) process.exitCode = 1;
