import { test, expect } from "@playwright/test";
import { originalPacks } from "../../src/modules/curriculum-engine/original-lessons";
test("all77 expanded lessons launch at mobile width and resume independent grade positions", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/");
  await page.locator(".direction").nth(1).getByRole("button").click();
  const course = page.getByLabel("TIL original school courses", {
    exact: true,
  });
  await course.locator("summary").first().click();
  const grade = course.getByLabel("Original course grade", { exact: true });
  for (let n = 1; n <= 11; n++) {
    await grade.selectOption(String(n));
    const select = course.getByLabel("TIL original course topic", {
      exact: true,
    });
    for (const pack of originalPacks.filter((p) => p.grade === n)) {
      await select.selectOption(pack.id);
      const article = course.getByRole("article");
      await expect(article.getByRole("heading", { level: 4 })).toHaveText(
        pack.title,
      );
      await expect(article).toContainText(pack.text);
      await expect(article).toContainText(pack.teaching.theory);
      await expect(article).toContainText(pack.teaching.revision);
      await expect(
        article.getByRole("textbox", { name: "Жазбаша жұмыс", exact: true }),
      ).toBeVisible();
    }
  }
  const writing = course.getByRole("textbox", {
    name: "Жазбаша жұмыс",
    exact: true,
  });
  await writing.fill(
    "Нұсқамды дәлелмен түзетемін. Қарсы пікірді бұрмаламай жеткіземін.",
  );
  await page.reload();
  await page.locator(".direction").nth(1).getByRole("button").click();
  await course.locator("summary").first().click();
  await expect(grade).toHaveValue("11");
  await expect(writing).toHaveValue(
    "Нұсқамды дәлелмен түзетемін. Қарсы пікірді бұрмаламай жеткіземін.",
  );
  await grade.selectOption("1");
  await expect(
    course.getByLabel("TIL original course topic", { exact: true }),
  ).toHaveValue("til-g1-shared-pencils");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
