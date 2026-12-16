import { defineConfig } from "@playwright/test";
// No local web server, auth state files, video, HAR or traces containing tokens.
export default defineConfig({
  testDir: ".",
  testMatch: "preview.spec.ts",
  workers: 1,
  timeout: 60000,
  reporter: [["list"]],
  use: { headless: true, trace: "off", video: "off", screenshot: "off" },
});
