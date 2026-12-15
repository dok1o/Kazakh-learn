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
      "нет опубликованного проверенного оглавления",
    );
    await expect(
      engine.getByRole("button", { name: "Запросить материал через сервер" }),
    ).toBeDisabled();
    await engine
      .getByLabel("Опора для практики", { exact: true })
      .selectOption("locative");
    const question = engine.getByLabel("Мен … оқимын. (в школе)", {
      exact: true,
    });
    await question.selectOption("мектептен");
    await question
      .locator("xpath=ancestor::form")
      .getByRole("button", { name: "Проверить короткое задание" })
      .click();
    await expect(engine).toContainText("Есть ошибка.");
    await expect(engine.locator("ol")).toContainText(
      "Жатыс септік — Рекомендуется повторить",
    );
    await page.reload();
    await page.locator(".direction").nth(1).getByRole("button").click();
    await expect(engine.locator("ol")).toContainText(
      "Жатыс септік — Рекомендуется повторить",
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
  await expect(engine.locator("ol")).toContainText(
    "Жатыс септік — Формируется",
  );
  await page.getByLabel("Класс каталога", { exact: true }).selectOption("7");
  await page
    .getByLabel("Поиск по автору, названию, издательству")
    .fill("Оразбаева");
  await page
    .getByLabel("Результаты поиска учебников")
    .getByRole("button", { name: "Выбрать учебник", exact: true })
    .click();
  await page.getByLabel("Номер темы", { exact: true }).fill("25");
  await page
    .getByRole("button", { name: "Начать с этой темы", exact: true })
    .click();
  await expect(engine.locator("ol")).toContainText(
    "Жатыс септік — Формируется",
  );
  await expect(
    page.getByRole("region", { name: "Текущая школьная позиция" }),
  ).toContainText("Нет данных о знаниях");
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
