import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const widths = [320, 375, 390, 430, 768, 1024, 1440];
for (const width of widths) {
  test(`mobile-first layouts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Open Kazakhstan",
    );
    await expect(page.locator(".hero-landscape")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page
      .getByRole("button", { name: "Try a lesson", exact: true })
      .first()
      .click();
    await expect(
      page.getByText("Translation hints", { exact: false }).first(),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await expect(page.getByText("Total XP", { exact: true })).toHaveCount(0);
    await page.getByLabel("Translation hints").selectOption("hidden");
    await expect(page.getByLabel("Translation hints")).toHaveValue("hidden");
    await page.getByRole("button", { name: "Got it", exact: true }).click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  });
}
test("school preferences and four skill responses survive reload", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".direction").nth(1).getByRole("button").click();
  await page.getByLabel("Teacher-provided topic").fill("Алматы");
  await page.getByRole("button", { name: "Create a self-study plan" }).click();
  await expect(
    page.getByRole("heading", { name: "Жазылым", exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("Your response / discussion notes")
    .first()
    .fill("Мен Алматыда тұрамын.");
  await page.reload();
  await page.locator(".direction").nth(1).getByRole("button").click();
  await expect(page.getByLabel("Teacher-provided topic")).toHaveValue("Алматы");
  await expect(
    page.getByLabel("Your response / discussion notes").first(),
  ).toHaveValue("Мен Алматыда тұрамын.");
});
test("teacher can create, edit and save a real local draft", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "I’m a teacher", exact: false })
    .click();
  await page.getByRole("button", { name: "New lesson", exact: true }).click();
  await page
    .getByLabel("Title", { exact: true })
    .fill("Алматы: reading and writing");
  await page.getByRole("button", { name: "Add block", exact: true }).click();
  await page.getByRole("button", { name: "Save version", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Draft saved");
  await page.reload();
  await page
    .getByRole("button", { name: "I’m a teacher", exact: false })
    .click();
  await expect(
    page.getByRole("button", {
      name: "Алматы: reading and writing",
      exact: false,
    }),
  ).toBeVisible();
});
test("landing meets automated WCAG checks", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
test("no cloud configuration does not pretend to sign in", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(
    page.getByText("Cloud access is not configured.", { exact: false }),
  ).toBeVisible();
});

for (const width of widths) {
  test(`Kazakh typing and tiles fit ${width}px`, async ({ page }) => {
    const { LESSONS } = await import("../../src/data/curriculum");
    for (const type of ["type", "tiles"] as const) {
      const lesson = LESSONS.find((l) =>
        l.exercises.some((e) => e.type === type),
      )!;
      const idx = lesson.exercises.findIndex((e) => e.type === type);
      await page.setViewportSize({ width, height: 780 });
      await page.goto("/");
      await page.evaluate(
        ({ lessonId, idx }) => {
          sessionStorage.setItem(
            "til-active-v2",
            JSON.stringify({ lesson: lessonId }),
          );
          sessionStorage.setItem(
            `til-session:lesson-${lessonId}`,
            JSON.stringify({
              id: "e2e-session",
              idx,
              events: [],
              phase: "answer",
              wasCorrect: null,
            }),
          );
        },
        { lessonId: lesson.id, idx },
      );
      await page.reload();
      if (type === "type") {
        const input = page.getByLabel("Your answer in Kazakh");
        await expect(input).toBeVisible();
        await input.fill("Қазақ тілі");
        expect(
          await input.evaluate((el) =>
            parseFloat(getComputedStyle(el).fontSize),
          ),
        ).toBeGreaterThanOrEqual(16);
        await page.getByRole("button", { name: "ә", exact: true }).click();
        await expect(input).toHaveValue("Қазақ тіліә");
        await page.reload();
        await expect(page.getByLabel("Your answer in Kazakh")).toHaveValue(
          "Қазақ тіліә",
        );
      } else {
        await expect(
          page.getByText("Tap the tiles to build the sentence"),
        ).toBeVisible();
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
    }
  });
}
test("lesson automated accessibility", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Try a lesson", exact: true })
    .first()
    .click();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
test("source-linked grade 11 route opens original lesson with honest review status", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".direction").nth(1).getByRole("button").click();
  await expect(
    page.getByRole("heading", {
      name: "Grade 11 · Kazakh language and literature",
    }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Жетісуға жауапты саяхат · original lesson" })
    .click();
  await expect(
    page.getByText("Awaiting teacher review. No official grade.", {
      exact: false,
    }),
  ).toBeVisible();
  await expect(
    page.getByText("Сынып Жетісуға саяхат жоспарын талқылады.", {
      exact: false,
    }),
  ).toBeVisible();
  await expect(
    page.getByText("Есімше: табиғатты қорғайтын саяхатшы;", { exact: false }),
  ).toBeVisible();
});

for (const width of widths) {
  test(`grade 11 pilot remains readable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.locator(".direction").nth(1).getByRole("button").click();
    await page
      .getByRole("button", {
        name: "Жетісуға жауапты саяхат · original lesson",
      })
      .click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    const inputs = page.locator("input,textarea,select");
    for (let i = 0; i < (await inputs.count()); i++)
      expect(
        await inputs
          .nth(i)
          .evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
      ).toBeGreaterThanOrEqual(16);
  });
}
