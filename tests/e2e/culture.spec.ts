import { test, expect } from "@playwright/test";
import { culturalModules } from "../../src/data/cultural-modules";
for (const width of [320, 375, 390, 430, 768, 1024, 1440])
  test(`twelve independent cultural journeys and private notes at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page
      .getByRole("button", { name: "Explore Kazakhstan", exact: true })
      .click();
    const workspace = page.getByLabel("TIL cultural journeys", { exact: true });
    await expect(workspace.getByRole("heading", { level: 1 })).toBeVisible();
    const navigation = page.getByRole("navigation", {
      name: "Cultural journeys",
      exact: true,
    });
    await expect(navigation.getByRole("button")).toHaveCount(12);
    for (const m of culturalModules) {
      await navigation
        .getByRole("button", {
          name: new RegExp(m.title.en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
        })
        .click();
      await expect(workspace.getByRole("heading", { level: 2 })).toHaveText(
        m.title.en,
      );
      await expect(workspace).toContainText(m.story.kk);
    }
    await workspace
      .getByRole("textbox")
      .fill("Мен өз кезегімді күтемін. Мұнда отыруға бола ма?");
    await workspace
      .getByRole("button", { name: "Save to notebook" })
      .first()
      .click();
    const saved = await page.evaluate(
      () => JSON.parse(localStorage.getItem("til-state-v2")!).notebook,
    );
    expect(saved["culture-library"]).toBeTruthy();
    await page.reload();
    await page
      .getByRole("button", { name: "Explore Kazakhstan", exact: true })
      .click();
    await expect(workspace.getByRole("heading", { level: 2 })).toHaveText(
      culturalModules[11].title.en,
    );
    await expect(workspace.getByRole("textbox")).toHaveValue(
      "Мен өз кезегімді күтемін. Мұнда отыруға бола ма?",
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await workspace
      .getByRole("button", { name: "Start reading and mixed practice" })
      .click();
    await expect(page.getByLabel("Reading and explanation")).toContainText(
      culturalModules[11].story.kk,
    );
    await expect(
      page.getByRole("button", { name: "Got it", exact: true }),
    ).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Reading and explanation")).toContainText(
      culturalModules[11].story.kk,
    );
  });

test("culture reading feeds actual mistakes into personal practice without listening credit", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore Kazakhstan", exact: true })
    .click();
  const m = culturalModules[0],
    workspace = page.getByLabel("TIL cultural journeys", { exact: true });
  await workspace
    .getByRole("button", { name: "Start reading and mixed practice" })
    .click();
  for (let i = 0; i < 5; i++)
    await page.getByRole("button", { name: "Got it", exact: true }).click();
  // Make one real mismatch, then repair it: first-attempt evidence stays wrong.
  await page.getByRole("button", { name: m.words[0].kz, exact: true }).click();
  await page
    .getByRole("button", { name: m.words[1].meaning.en, exact: true })
    .click();
  for (const word of m.words) {
    await page.getByRole("button", { name: word.kz, exact: true }).click();
    await page
      .getByRole("button", { name: word.meaning.en, exact: true })
      .click();
  }
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  const state = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("til-state-v2")!),
  );
  expect(
    state.events.filter((e: { outcome: string }) => e.outcome === "exposure"),
  ).toHaveLength(5);
  expect(
    state.events.some(
      (e: { outcome: string; vocab: string[] }) =>
        e.outcome === "incorrect" && e.vocab.includes("culture-guide"),
    ),
  ).toBe(true);
  expect(state.listeningCorrect).toBe(0);
  expect(state.completedLessons).toEqual({});
  // Reload on an actual graded step instead of restoring at the first story.
  await page.reload();
  await expect(page.getByText(m.dialogue[0].kk, { exact: true })).toBeVisible();
  await page
    .getByRole("button", {
      name: new RegExp(m.dialogue[1].kk.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
    })
    .click();
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(
    page.getByText("The first response addresses", { exact: false }),
  ).toBeVisible();
});

for (const [locale, button, heading] of [
  ["kk", "Қазақстанды таны", "Сөзден — кездесуге."],
  ["ru", "Знакомство с Казахстаном", "От слова — к встрече."],
  ["en", "Explore Kazakhstan", "From a word to an encounter."],
] as const)
  test(`culture interface and writing export in ${locale}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto("/");
    await page.locator("#lang").selectOption(locale);
    await page.getByRole("button", { name: button, exact: true }).click();
    const workspace = page.getByLabel(
      locale === "kk"
        ? "TIL мәдени маршруттары"
        : locale === "ru"
          ? "Культурные маршруты TIL"
          : "TIL cultural journeys",
      { exact: true },
    );
    await expect(workspace.getByRole("heading", { level: 1 })).toHaveText(
      heading,
    );
    await workspace
      .getByRole("textbox")
      .fill("Мен қазақша үйреніп жүрмін. Алдымен рұқсат сұраймын.");
    const downloadPromise = page.waitForEvent("download");
    await workspace
      .getByRole("button", {
        name:
          locale === "kk"
            ? "Жеке жазылымды жүктеу"
            : locale === "ru"
              ? "Скачать личную письменную работу"
              : "Download personal writing",
        exact: true,
      })
      .click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("til-cultural-writing.txt");
    const stream = await download.createReadStream();
    let result = "";
    for await (const chunk of stream!) result += chunk.toString();
    expect(result).toContain("Мен қазақша үйреніп жүрмін.");
    expect(result).toContain(
      locale === "kk"
        ? "Адам тексеруі қажет"
        : locale === "ru"
          ? "Требуется проверка человеком"
          : "Human review required",
    );
    if (locale === "kk") {
      await workspace
        .getByRole("button", {
          name: "Оқу мен аралас практиканы бастау",
          exact: true,
        })
        .click();
      for (let i = 0; i < 5; i++)
        await page
          .getByRole("button", { name: "Түсіндім", exact: true })
          .click();
      await expect(
        page.getByRole("button", {
          name: culturalModules[0].words[0].meaning.kk,
          exact: true,
        }),
      ).toBeVisible();
    }
    if (locale === "en")
      await page.screenshot({ path: ".cache/culture-375.png", fullPage: true });
  });

test("culture module automated accessibility", async ({ page }) => {
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore Kazakhstan", exact: true })
    .click();
  await expect(
    page.getByLabel("TIL cultural journeys", { exact: true }),
  ).toBeVisible();
  expect(
    (
      await new AxeBuilder({ page })
        .include("#main-content")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
});
