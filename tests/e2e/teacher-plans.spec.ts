import { test, expect } from "@playwright/test";
test("private ҚМЖ/КТЖ import previews, confirms, persists and reuses existing material without AI", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/");
  await page
    .getByRole("button", { name: "I’m a teacher", exact: false })
    .click();
  const importer = page.getByLabel("Private teaching plan import", {
    exact: true,
  });
  await importer.locator("summary").first().click();
  await importer
    .getByRole("textbox", { name: "Plan title", exact: true })
    .fill("Қала туралы жеке жоспар");
  await importer
    .getByRole("combobox", { name: "Plan grade", exact: true })
    .selectOption("7");
  await importer
    .getByRole("textbox", { name: "Plan learning objective", exact: true })
    .fill("Мәтіндегі деректі түсіндір.");
  await importer
    .getByRole("textbox", { name: "Plan table (TSV)", exact: true })
    .fill(
      "Stage\tContent\tMinutes\nOpening\tҚала туралы сұрақ қой.\t5\nReading\tМәтінді салыстыр.\t10",
    );
  await importer
    .getByRole("button", { name: "Preview and validate", exact: true })
    .click();
  await expect(importer).toContainText("Қала туралы сұрақ қой.");
  await importer
    .getByRole("button", { name: "Confirm and open in editor", exact: true })
    .click();
  await expect(
    page.getByRole("textbox", { name: "Title", exact: true }),
  ).toHaveValue("Қала туралы жеке жоспар");
  await page.getByRole("button", { name: "Save version", exact: true }).click();
  await importer
    .getByRole("combobox", { name: "Plan type", exact: true })
    .selectOption("ktj");
  await importer
    .getByRole("textbox", { name: "Plan table (TSV)", exact: true })
    .fill("Topic\tObjective\tHours\tQuarter\nҚала\tДәлелді жауап жаз.\t2\t1");
  await importer
    .getByRole("button", { name: "Preview and validate", exact: true })
    .click();
  const plan = page.getByLabel("Private yearly plan", { exact: true });
  await expect(plan).toContainText("Дәлелді жауап жаз.");
  await plan
    .getByRole("button", { name: "Save КТЖ on device", exact: true })
    .click();
  await page.reload();
  await page
    .getByRole("button", { name: "I’m a teacher", exact: false })
    .click();
  await importer.locator("summary").first().click();
  await expect(plan).toContainText("Дәлелді жауап жаз.");
  const material = plan.getByRole("combobox", {
    name: "Manually choose suitable material",
    exact: true,
  });
  const option = await material.locator("option").nth(1).getAttribute("value");
  await material.selectOption(option!);
  await expect(
    page.getByRole("textbox", { name: "Title", exact: true }),
  ).not.toHaveValue("Қала туралы жеке жоспар");
  await plan
    .getByRole("button", { name: "Delete КТЖ from device", exact: true })
    .click();
  await expect(plan).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
