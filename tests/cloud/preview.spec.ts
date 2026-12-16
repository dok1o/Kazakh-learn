import { test, expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
const origin = process.env.TIL_STAGING_URL!;
for (const width of [375, 1440])
  test(`real protected Preview unauthenticated persona at ${width}`, async ({
    browser,
  }) => {
    expect(new URL(origin).hostname.startsWith("til-staging-synthetic-")).toBe(
      true,
    );
    expect(process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "Owner must configure provider automation secret; protection stays enabled").toBeTruthy();
    const context = await browser.newContext({
      viewport: { width, height: 1000 },
    });
    const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
    // The provider-supported automation header is sent ONLY to this exact Preview
    // origin, never Supabase/third-party requests and never query strings/artifacts.
    if (bypass)
      await context.route(origin + "/**", (route) =>
        route.continue({
          headers: {
            ...route.request().headers(),
            "x-vercel-protection-bypass": bypass,
          },
        }),
      );
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.name));
    try {
      const response = await page.goto(origin);
      expect(response?.status()).toBe(200);
      await page.locator(".direction").nth(1).getByRole("button").click();
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      expect(errors).toEqual([]);
      await mkdir(".cache/staging-results", { recursive: true });
      await writeFile(
        `.cache/staging-results/browser-${width}.json`,
        JSON.stringify({
          commit: process.env.GITHUB_SHA,
          width,
          passed: true,
          scope:
            "Actual deployed unauthenticated browser; no authenticated persona or SMTP claim",
        }),
      );
    } finally {
      await context.close();
    }
  });
