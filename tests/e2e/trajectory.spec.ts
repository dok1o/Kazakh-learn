import { test, expect } from "@playwright/test";
for (const width of [320, 375, 390, 430, 768, 1024, 1440])
  test(`catalogue direct-start and persistence at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.locator(".direction").nth(1).getByRole("button").click();
    await page
      .getByLabel("Catalogue grade", { exact: true })
      .selectOption("11");
    await page
      .getByLabel("Search author, title or publisher")
      .fill("Ерназарова");
    await expect(
      page.getByLabel("Textbook search results").locator("article"),
    ).toHaveCount(1);
    await page.getByLabel("Topic number", { exact: true }).fill("25");
    await page
      .getByRole("button", { name: "Start from this topic", exact: true })
      .click();
    const current = page.getByRole("region", {
      name: "Current school position",
    });
    await expect(current.getByRole("heading")).toHaveText("Topic 25");
    await expect(current).toContainText("No knowledge evidence yet");
    await current
      .getByRole("button", { name: "Previously studied", exact: true })
      .click();
    await page.reload();
    await page.locator(".direction").nth(1).getByRole("button").click();
    await expect(current).toContainText(
      "Previously studied — learner-reported",
    );
    await page.getByLabel("Topic number", { exact: true }).fill("1");
    await page
      .getByRole("button", { name: "Start from this topic", exact: true })
      .click();
    await expect(current.getByRole("heading")).toHaveText("Topic 1");
    await expect(current).toContainText("No knowledge evidence yet");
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
  await page.getByLabel("Topic number", { exact: true }).fill("25");
  await page
    .getByRole("button", { name: "Start from this topic", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "Optional mini-diagnostic",
      exact: true,
    })
    .click();
  await page
    .getByLabel("Мен … кітап оқимын. (in the library)", { exact: true })
    .selectOption("кітапхана");
  await page.getByRole("button", { name: "Show recommendations" }).click();
  await expect(page.getByLabel("Mini-diagnostic")).toContainText(
    "Жатыс септік: this answer contains an error",
  );
  await expect(page.getByLabel("Mini-diagnostic")).toContainText(
    "Тәуелдік жалғау: no evidence",
  );
  await expect(
    page.getByRole("button", { name: "Start from this topic", exact: true }),
  ).toBeEnabled();
});
