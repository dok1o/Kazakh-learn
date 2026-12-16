import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const width of [320, 375, 390, 430, 768, 1024, 1440])
  test(`deterministic engine is usable without AI at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.locator(".direction").nth(1).getByRole("button").click();
    const engine = page.getByRole("region", {
      name: "TIL Adaptive Curriculum Engine",
      exact: true,
    });
    await expect(engine).toContainText(
      "No verified contents have been published",
    );
    await expect(
      engine.getByRole("button", { name: "Request material from server" }),
    ).toBeDisabled();
    await engine
      .getByLabel("Practice prerequisite", { exact: true })
      .selectOption("locative");
    const question = engine.getByLabel("Мен … оқимын. (в школе)", {
      exact: true,
    });
    await question.selectOption("мектептен");
    await question
      .locator("xpath=ancestor::form")
      .getByRole("button", { name: "Check short exercise" })
      .click();
    await expect(engine).toContainText("There is an error.");
    await expect(engine.locator("ol")).toContainText(
      "Жатыс септік — Revision recommended",
    );
    await page.reload();
    await page.locator(".direction").nth(1).getByRole("button").click();
    await expect(engine.locator("ol")).toContainText(
      "Жатыс септік — Revision recommended",
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
test("changing school book preserves common skill evidence, not a fake mastered topic", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".direction").nth(1).getByRole("button").click();
  const engine = page.getByRole("region", {
    name: "TIL Adaptive Curriculum Engine",
    exact: true,
  });
  const question = engine.getByLabel("Мен … оқимын. (в школе)", {
    exact: true,
  });
  await question.selectOption("мектепте");
  await question.locator("xpath=ancestor::form").getByRole("button").click();
  await expect(engine.locator("ol")).toContainText("Жатыс септік — Developing");
  await page.getByLabel("Catalogue grade", { exact: true }).selectOption("7");
  await page.getByLabel("Search author, title or publisher").fill("Оразбаева");
  await page
    .getByLabel("Textbook search results")
    .getByRole("button", { name: "Select textbook", exact: true })
    .click();
  await page.getByLabel("Topic number", { exact: true }).fill("25");
  await page
    .getByRole("button", { name: "Start from this topic", exact: true })
    .click();
  await expect(engine.locator("ol")).toContainText("Жатыс септік — Developing");
  await expect(
    page.getByRole("region", { name: "Current school position" }),
  ).toContainText("No knowledge evidence yet");
});
test("engine automated accessibility checks", async ({ page }) => {
  await page.goto("/");
  await page.locator(".direction").nth(1).getByRole("button").click();
  await expect(
    page.getByRole("region", {
      name: "TIL Adaptive Curriculum Engine",
      exact: true,
    }),
  ).toBeVisible();
  const result = await new AxeBuilder({ page })
    .include('[aria-label="TIL Adaptive Curriculum Engine"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(result.violations).toEqual([]);
});
