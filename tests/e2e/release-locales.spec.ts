import { test, expect } from "@playwright/test";
import { p } from "../../src/lib/product-i18n";
import { t, type Locale } from "../../src/lib/i18n";
import { editorialText } from "../../src/lib/editorial-i18n";
import AxeBuilder from "@axe-core/playwright";

// Separate agent-owned acceptance pass, not an independent reviewer or authenticated cloud evidence.
for (const width of [375, 1440])
  test(`language switching and local role boundaries at ${width}px`, async ({
    page,
  }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await page.locator(".direction").nth(1).getByRole("button").click();
    let locale: Locale = "en";
    const go = async (id: string, label: string) => {
      if (width < 768)
        await page
          .getByRole("combobox", { name: p(locale, "navigation"), exact: true })
          .selectOption(id);
      else
        await page
          .locator(".app-sidebar")
          .getByRole("button", { name: label, exact: true })
          .click();
    };
    for (const next of ["kk", "ru", "en"] as const) {
      await go("settings", t(locale, "settings"));
      await page
        .getByRole("button", {
          name:
            next === "kk" ? "Қазақша" : next === "ru" ? "Русский" : "English",
          exact: true,
        })
        .click();
      locale = next;
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        t(locale, "settingsTitle"),
      );
      await go("school", p(locale, "schoolNav"));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        p(locale, "education"),
      );
      await expect(
        page.getByLabel(editorialText(locale, "catalogue.13"), { exact: true }),
      ).toBeVisible();
      const lessons = page.getByRole("region", {
        name: editorialText(locale, "school-ui.3"),
        exact: true,
      });
      await lessons
        .getByRole("button", {
          name: editorialText(locale, "school-ui.11"),
          exact: true,
        })
        .click();
      await expect(
        lessons.getByLabel(editorialText(locale, "school-ui.36"), {
          exact: true,
        }),
      ).toBeVisible();
      await expect(
        page.getByText(
          locale === "kk"
            ? "Сыныптар үшін мектептің бекітілген сервері қажет. Жергілікті режим қосылуды еліктемейді."
            : locale === "ru"
              ? "Для классов нужен согласованный сервер школы. Локальный режим не имитирует подключения."
              : "Classes require an approved school backend. Local mode does not simulate connections.",
          { exact: true },
        ),
      ).toBeVisible();
      await go("culture", p(locale, "culture"));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        locale === "kk"
          ? "Сөзден — кездесуге."
          : locale === "ru"
            ? "От слова — к встрече."
            : "From a word to an encounter.",
      );
      await go("studio", p(locale, "studioNav"));
      await page
        .getByRole("button", {
          name: editorialText(locale, "studio.47"),
          exact: true,
        })
        .click();
      const review = page.getByLabel(editorialText(locale, "closure.24"), {
        exact: true,
      });
      await review.locator("summary").first().click();
      await expect(review.getByRole("status")).toHaveText(
        locale === "kk"
          ? "Жіберілмеген"
          : locale === "ru"
            ? "Не отправлено"
            : "Not submitted",
      );
      const serverReview = page.getByLabel(
        editorialText(locale, "interface.30"),
        { exact: true },
      );
      await serverReview.locator("summary").first().click();
      await expect(serverReview).toContainText(
        locale === "kk"
          ? "Сервер бапталмаған."
          : locale === "ru"
            ? "Сервер не настроен."
            : "Backend is not configured.",
      );
      await go("live", p(locale, "liveNav"));
      await expect(
        page.getByRole("heading", {
          name: editorialText(locale, "live.18"),
          exact: true,
        }),
      ).toBeVisible();
      await expect(
        page.getByText(editorialText(locale, "live.19"), { exact: true }),
      ).toBeVisible();
      await go("account", p(locale, "account"));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        p(locale, "account"),
      );
      // No fake login form or account is offered while the backend is unavailable.
      await expect(page.locator('input[type="password"]')).toHaveCount(0);
      await go("learn", t(locale, "learn"));
      await expect(page.locator("h2").first()).not.toBeEmpty();
      await go("grammar", t(locale, "grammar"));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        t(locale, "grammarTitle"),
      );
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    await page.getByRole("button", { name: "қала", exact: true }).focus();
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: "кітап", exact: true }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const accessibility = await new AxeBuilder({ page })
      .include("main")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(accessibility.violations).toEqual([]);
    expect(errors).toEqual([]);
  });
