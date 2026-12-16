import { test, expect } from "@playwright/test";
test("exact2019 publisher contents exposes36metadata headings and reuses a labelled original support", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/");
  await page.locator(".direction").nth(1).getByRole("button").click();
  await page.getByLabel("Класс каталога", { exact: true }).selectOption("9");
  await page
    .getByLabel("Поиск по автору, названию, издательству")
    .fill("Мамаева");
  const card = page
    .getByLabel("Результаты поиска учебников")
    .getByRole("article")
    .filter({
      has: page.getByText("М. Мамаева, Ж. Мукашова", { exact: true }),
    });
  await card
    .getByRole("button", { name: "Выбрать учебник", exact: true })
    .click();
  const contents = page.getByLabel("Publisher contents metadata", {
    exact: true,
  });
  await contents.locator("summary").first().click();
  await expect(contents).toContainText("978-601-07-1083-2");
  await expect(contents).toContainText("36 headings");
  await expect(contents).toContainText("Бала және жастар құқығы");
  await expect(contents).toContainText(
    "Қазақстандағы ерекше қорғалатын табиғи аумақтар",
  );
  await contents
    .locator("details")
    .filter({
      has: page.getByText(
        "Supplemental skill practice (not a topic replacement)",
        { exact: true },
      ),
    })
    .first()
    .locator("summary")
    .click();
  await contents
    .getByRole("button", {
      name: "Пікірді қызметтік хатқа айналдыру",
      exact: true,
    })
    .first()
    .click();
  const reused = contents.getByLabel("Reused supplemental material", {
    exact: true,
  });
  await expect(reused).toContainText(
    "It is neither textbook text nor a complete equivalent",
  );
  await expect(reused.getByRole("heading", { level: 4 })).toHaveText(
    "Пікірді қызметтік хатқа айналдыру",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
