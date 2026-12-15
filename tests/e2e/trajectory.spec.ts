import { test, expect } from "@playwright/test";
for (const width of [320, 375, 390, 430, 768, 1024, 1440])
  test(`catalogue direct-start and persistence at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.locator(".direction").nth(1).getByRole("button").click();
    await page.getByLabel("Класс каталога", { exact: true }).selectOption("11");
    await page
      .getByLabel("Поиск по автору, названию, издательству")
      .fill("Ерназарова");
    await expect(
      page.getByLabel("Результаты поиска учебников").locator("article"),
    ).toHaveCount(1);
    await page.getByLabel("Номер темы", { exact: true }).fill("25");
    await page
      .getByRole("button", { name: "Начать с этой темы", exact: true })
      .click();
    const current = page.getByRole("region", {
      name: "Текущая школьная позиция",
    });
    await expect(current.getByRole("heading")).toHaveText("Тема 25");
    await expect(current).toContainText("Нет данных о знаниях");
    await current
      .getByRole("button", { name: "Ранее изучал(а)", exact: true })
      .click();
    await page.reload();
    await page.locator(".direction").nth(1).getByRole("button").click();
    await expect(current).toContainText("Ранее изучал(а) — со слов ученика");
    await page.getByLabel("Номер темы", { exact: true }).fill("1");
    await page
      .getByRole("button", { name: "Начать с этой темы", exact: true })
      .click();
    await expect(current.getByRole("heading")).toHaveText("Тема 1");
    await expect(current).toContainText("Нет данных о знаниях");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
test("optional diagnosis distinguishes unknown and error without blocking navigation", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".direction").nth(1).getByRole("button").click();
  await page.getByLabel("Номер темы", { exact: true }).fill("25");
  await page
    .getByRole("button", { name: "Начать с этой темы", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "Необязательная мини-диагностика",
      exact: true,
    })
    .click();
  await page
    .getByLabel("Мен … кітап оқимын. (в библиотеке)", { exact: true })
    .selectOption("кітапхана");
  await page.getByRole("button", { name: "Показать рекомендации" }).click();
  await expect(page.getByLabel("Мини-диагностика")).toContainText(
    "Жатыс септік: в этом задании есть ошибка",
  );
  await expect(page.getByLabel("Мини-диагностика")).toContainText(
    "Тәуелдік жалғау: нет данных",
  );
  await expect(
    page.getByRole("button", { name: "Начать с этой темы", exact: true }),
  ).toBeEnabled();
});
