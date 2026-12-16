import { test, expect } from "@playwright/test";
import { schoolLessons } from "../../src/modules/education/school-lessons";
import { schoolScript } from "../../src/modules/education/school-script";
test("student opens an exact book, completes a real lesson and resumes without prior completion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator(".direction").nth(1).getByRole("button").click();
  const card = page
    .locator("article")
    .filter({ hasText: "Ф. Оразбаева" })
    .filter({ hasText: "11 GRADE" });
  await card.getByRole("button", { name: /Select textbook|Selected/ }).click();
  const region = page.getByRole("region", {
    name: "TIL school lessons",
    exact: true,
  });
  await region.getByLabel("Confirmed textbook topic").selectOption("tb11-p2-5");
  const lesson = schoolLessons.find((l) => l.id === "tb11-p2-5")!;
  await expect(region).toContainText(lesson.text);
  const q = region.locator("article select");
  const answers = [
    ...lesson.questions.map((x) => x.answer),
    ...schoolScript(0).map((x) => x.answer),
  ];
  for (let i = 0; i < answers.length; i++)
    await q.nth(i).selectOption(answers[i]);
  await region
    .getByRole("button", { name: "Check answers", exact: true })
    .click();
  await region
    .getByLabel("Written work", { exact: true })
    .fill(
      "Жауапты саяхат табиғатты құрметтеуден басталады. Біз белгіленген соқпақпен жүріп, қалдықты кері алып кетуіміз керек. Ауыл тұрғындарының еңбегін де бағалау маңызды.",
    );
  await region
    .getByLabel("Speaking plan / reflection")
    .fill(
      "Алдымен рұқсат сұраймын. Содан кейін ұсынысымды айтып, екі дәлел келтіремін.",
    );
  // Editing open work clears checked state; verify closed tasks once more.
  await region
    .getByRole("button", { name: "Check answers", exact: true })
    .click();
  await region.getByRole("button", { name: "I have finished — save" }).click();
  await expect(region).toContainText("Marked complete by the learner");
  await page.reload();
  await page.locator(".direction").nth(1).getByRole("button").click();
  await card.getByRole("button", { name: /Select textbook|Selected/ }).click();
  await expect(region).toContainText("Marked complete by the learner");
  expect(
    await page.evaluate(
      () =>
        JSON.parse(
          localStorage.getItem("til-school-learning-v1:216-ru-11-2020-9")!,
        ).completed,
    ),
  ).toEqual(["tb11-p2-5"]);
  await region
    .getByRole("button", { name: "New supplementary version" })
    .click();
  await expect(region).toContainText("«мектеп» сөзінің соңғы буыны");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("private Kazakh TOC review and program fallback remain distinct", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".direction").nth(1).getByRole("button").click();
  const region = page.getByRole("region", {
    name: "TIL school lessons",
    exact: true,
  });
  await region
    .getByRole("button", { name: "By official programme", exact: true })
    .click();
  await expect(region).toContainText(
    "This is a programme, not the selected textbook",
  );
  await region
    .getByRole("button", { name: "Open an original lesson for this unit" })
    .last()
    .click();
  await expect(region.getByRole("article")).toContainText("PROGRAMME ROUTE");
  await region
    .getByRole("button", { name: "My contents / teacher's programme" })
    .click();
  await region
    .getByLabel("Review and correct topics")
    .fill("1. Әлеуметтік мәселе\n25. Қазақстандағы экотуризм");
  await region
    .getByRole("button", { name: "Confirm private structure" })
    .click();
  await region
    .getByLabel("Current private-plan topic")
    .selectOption("25. Қазақстандағы экотуризм");
  await expect(region).toContainText(
    "This is a private topic, not a confirmed textbook number",
  );
  await expect(region.getByRole("article")).toHaveCount(0);
});
