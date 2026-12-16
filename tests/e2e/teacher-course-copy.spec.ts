import { test, expect } from "@playwright/test";
import { schoolLessons } from "../../src/modules/education/school-lessons";

test("teacher copies an original course to a private editable draft, saves and restores it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/");
  await page
    .getByRole("button", { name: "I’m a teacher", exact: false })
    .click();
  await page
    .getByText("Create an editable copy of one of 100 original lessons", {
      exact: true,
    })
    .click();
  const source = schoolLessons.find((l) => l.grade === 11 && l.teaching)!;
  await page
    .getByLabel("Source lesson", { exact: true })
    .selectOption(source.id);
  await expect(page.getByLabel("Title", { exact: true })).toHaveValue(
    source.title,
  );
  const initialValues = await page
    .locator("textarea")
    .evaluateAll((nodes) => nodes.map((n) => (n as HTMLTextAreaElement).value));
  expect(initialValues).toContain(source.text);
  await page.getByRole("button", { name: "Save version", exact: true }).click();
  await page
    .getByLabel("Title", { exact: true })
    .fill("Авторлық сабақтың жеке нұсқасы");
  await page.getByRole("button", { name: "Save version", exact: true }).click();
  await expect(page.getByRole("status").first()).toContainText("Draft saved");
  await page.reload();
  await page
    .getByRole("button", { name: "I’m a teacher", exact: false })
    .click();
  await page
    .getByRole("button", { name: /Авторлық сабақтың жеке нұсқасы/ })
    .click();
  await expect(page.getByLabel("Title", { exact: true })).toHaveValue(
    "Авторлық сабақтың жеке нұсқасы",
  );
  const values = await page
    .locator("textarea")
    .evaluateAll((nodes) => nodes.map((n) => (n as HTMLTextAreaElement).value));
  expect(values).toContain(source.text);
  const history = page.getByLabel("Local lesson version history", {
    exact: true,
  });
  await history.locator("summary").click();
  await history
    .getByRole("button", { name: `Restore · 1 · ${source.title}`, exact: true })
    .click();
  await expect(page.getByLabel("Title", { exact: true })).toHaveValue(
    source.title,
  );
  await page.getByRole("button", { name: "Save version", exact: true }).click();
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("til-drafts-v1") ?? "[]"),
  );
  expect(saved).toHaveLength(1);
  expect(saved[0].revision).toBeGreaterThan(3);
  expect(saved[0].status).toBe("draft");

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
