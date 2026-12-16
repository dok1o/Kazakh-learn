import { test, expect } from "@playwright/test";
test("personal topic resolution uses factory and refuses unknown numbered content", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".direction").nth(1).getByRole("button").click();
  const r = page.getByRole("region", {
    name: "Школьные уроки TIL",
    exact: true,
  });
  await r
    .getByText("Указать тему вручную, в том числе №25", { exact: true })
    .click();
  await r.getByLabel("Название текущей темы", { exact: true }).fill("25");
  await expect(r).toContainText(
    "Достаточного подтверждённого материала для этой темы нет",
  );
  await r
    .getByLabel("Название текущей темы", { exact: true })
    .fill("экотуризм");
  await r
    .getByRole("button", {
      name: "Сформировать урок: Қазақстандағы экотуризмнің дамуы",
    })
    .click();
  await expect(r.getByRole("article")).toContainText("Жетісудағы ауылға");
  await r
    .getByText("Lesson Factory: опоры и целевая практика", { exact: true })
    .click();
  await expect(r).toContainText("factory-1.0.0");
  await page.reload();
  await page.locator(".direction").nth(1).getByRole("button").click();
  await expect(r.getByRole("article")).toContainText("Жетісудағы ауылға");
});
for (const ocrWidth of [375, 1280])
  test(`actual Kazakh OCR and personal-route confirmation at ${ocrWidth}px`, async ({
    page,
  }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width: ocrWidth, height: 900 });
    const external: string[] = [];
    page.on("request", (r) => {
      if (
        !r.url().startsWith("http://127.0.0.1:3000") &&
        !/^(data|blob):/.test(r.url())
      )
        external.push(r.url());
    });
    await page.goto("/");
    await page.locator(".direction").nth(1).getByRole("button").click();
    const r = page.getByRole("region", {
      name: "Школьные уроки TIL",
      exact: true,
    });
    await r
      .getByRole("button", { name: "Моё оглавление / программа учителя" })
      .click();
    await r
      .getByText("TOC photo or PDF — local recognition", {
        exact: true,
      })
      .click();
    const png = await page.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = 1800;
      c.height = 500;
      const x = c.getContext("2d")!;
      x.fillStyle = "white";
      x.fillRect(0, 0, c.width, c.height);
      x.fillStyle = "black";
      x.font = "70px sans-serif";
      x.fillText("1. Қазақ тілі", 60, 150);
      x.fillText("2. Менің отбасым", 60, 300);
      return c.toDataURL("image/png").split(",")[1];
    });
    await r.getByLabel("Permitted photo / PDF", { exact: true }).setInputFiles({
      name: "toc.png",
      mimeType: "image/png",
      buffer: Buffer.from(png, "base64"),
    });
    await r.getByRole("checkbox", { name: /I have the right/ }).check();
    await r.getByRole("button", { name: "Recognize on device" }).click();
    await expect(r).toContainText("Text received.", { timeout: 90000 });
    expect(
      await r.getByLabel("Проверить и исправить темы").inputValue(),
    ).toMatch(/Қазақ|қазақ/);
    await r
      .getByRole("button", { name: "Подтвердить личную структуру" })
      .click();
    await expect(r.getByLabel("Текущая тема личного плана")).toBeVisible();
    // Exercise the PDF rendering + OCR path using an actual raster-only PDF.
    const pdfPage = await page.context().newPage();
    await pdfPage.setContent(
      `<img style="width:100%" src="data:image/png;base64,${png}">`,
    );
    const pdf = await pdfPage.pdf({ format: "A4" });
    await pdfPage.close();
    await r.getByLabel("Permitted photo / PDF", { exact: true }).setInputFiles({
      name: "toc.pdf",
      mimeType: "application/pdf",
      buffer: pdf,
    });
    await r.getByLabel("Number of pages", { exact: true }).fill("1");
    await r.getByRole("button", { name: "Recognize on device" }).click();
    await expect(r).toContainText("Text received.", { timeout: 90000 });
    expect(
      await r.getByLabel("Проверить и исправить темы").inputValue(),
    ).toMatch(/Қазақ|қазақ/);
    // The learner edits OCR errors and chooses an arbitrary numbered topic.
    await r
      .getByLabel("Проверить и исправить темы")
      .fill("25. Қазақстандағы экотуризмнің дамуы\n26. Тексерілмеген тақырып");
    await r
      .getByRole("button", { name: "Подтвердить личную структуру" })
      .click();
    await r
      .getByLabel("Текущая тема личного плана")
      .selectOption("25. Қазақстандағы экотуризмнің дамуы");
    await expect(r.getByRole("article")).toHaveCount(0);
    await r
      .getByRole("button", {
        name: "Сформировать урок: Қазақстандағы экотуризмнің дамуы",
      })
      .click();
    await expect(r.getByRole("article")).toContainText("Жетісудағы ауылға");
    await page.reload();
    await page.locator(".direction").nth(1).getByRole("button").click();
    await expect(r.getByLabel("Текущая тема личного плана")).toHaveValue(
      "25. Қазақстандағы экотуризмнің дамуы",
    );
    await expect(r.getByRole("article")).toContainText("Жетісудағы ауылға");
    expect(external).toEqual([]);
  });

for (const [grade, title] of [
  [5, "Қазақ отбасының дәстүрлері"],
  [6, "«Отбасы күнін» тойладық"],
  [10, "Еңбек нарығы"],
] as const)
  test(`factory lesson is reachable from real grade ${grade} textbook`, async ({
    page,
  }) => {
    await page.goto("/");
    await page.locator(".direction").nth(1).getByRole("button").click();
    await page
      .getByLabel("Catalogue grade", { exact: true })
      .selectOption(String(grade));
    const card = page
      .locator("article")
      .filter({ hasText: "Ф. Оразбаева" })
      .filter({ hasText: "Көкжиек-Горизонт" });
    await card
      .getByRole("button", { name: "Select textbook", exact: true })
      .click();
    const r = page.getByRole("region", {
      name: "Школьные уроки TIL",
      exact: true,
    });
    await r.getByLabel("Подтверждённая тема учебника").selectOption({
      label:
        grade === 6
          ? "Часть 1 · номер не подтверждён · " + title
          : "Часть 1 · 1–2 · " + title,
    });
    await expect(r.getByRole("article")).toContainText(title);
    await expect(r.getByLabel("Жазбаша жұмыс", { exact: true })).toBeVisible();
    await r
      .getByText("Lesson Factory: опоры и целевая практика", { exact: true })
      .click();
    await expect(r).toContainText("Единая база знаний");
  });

test("every official grade 11 unit opens its own intended material", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".direction").nth(1).getByRole("button").click();
  const r = page.getByRole("region", {
    name: "Школьные уроки TIL",
    exact: true,
  });
  await r
    .getByRole("button", { name: "По государственной программе", exact: true })
    .click();
  const buttons = r.getByRole("button", {
    name: "Открыть авторский урок по разделу",
    exact: true,
  });
  await expect(buttons).toHaveCount(13);
  for (let n = 0; n < 13; n++) {
    await buttons.nth(n).click();
    await expect(r.getByRole("article")).toContainText("МАРШРУТ ПО ПРОГРАММЕ");
    await expect(
      r.getByRole("article").getByRole("heading", { level: 4 }),
    ).not.toBeEmpty();
  }
  await expect(r.getByRole("article")).toContainText("Бос уақыт");
});

test("multipage text PDF stays local, respects page bounds and does not overwrite corrected text on failure", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.goto("/");
  const pdfPage = await page.context().newPage();
  await pdfPage.setContent(
    `<style>body{font:20px sans-serif}section{break-after:page}</style><section>1. Қазақ тілі және әдебиеті. Оқылым мен жазылым.</section><section>25. Қазақстандағы экотуризмнің дамуы. Табиғат пен адам.</section><div>26. Қаладағы қоғамдық көлік. Күнделікті қауіпсіз сапар.</div>`,
  );
  const pdf = await pdfPage.pdf({ format: "A4" });
  await pdfPage.close();
  const external: string[] = [];
  page.on("request", (r) => {
    if (
      !r.url().startsWith("http://127.0.0.1:3000") &&
      !/^(data|blob):/.test(r.url())
    )
      external.push(r.url());
  });
  await page.locator(".direction").nth(1).getByRole("button").click();
  const r = page.getByRole("region", {
    name: "Школьные уроки TIL",
    exact: true,
  });
  await r
    .getByRole("button", { name: "Моё оглавление / программа учителя" })
    .click();
  await r
    .getByText("TOC photo or PDF — local recognition", { exact: true })
    .click();
  const upload = r.getByLabel("Permitted photo / PDF", { exact: true });
  await upload.setInputFiles({
    name: "synthetic-three-pages.pdf",
    mimeType: "application/pdf",
    buffer: pdf,
  });
  await r.getByRole("checkbox", { name: /I have the right/ }).check();
  await r.getByLabel("First PDF page", { exact: true }).fill("2");
  await r.getByLabel("Number of pages", { exact: true }).fill("2");
  await r.getByRole("button", { name: "Recognize on device" }).click();
  await expect(r).toContainText("Text received.");
  const corrected = r.getByLabel("Проверить и исправить темы");
  await expect(corrected).toHaveValue(/25\./);
  await expect(corrected).toHaveValue(/26\./);
  expect(await corrected.inputValue()).not.toContain("1. Қазақ");
  await corrected.fill("25. Қазақстандағы экотуризмнің дамуы");
  await r.getByLabel("First PDF page", { exact: true }).fill("8");
  await r.getByRole("button", { name: "Recognize on device" }).click();
  await expect(r).toContainText("The first page is outside this PDF.");
  await expect(corrected).toHaveValue("25. Қазақстандағы экотуризмнің дамуы");
  await upload.setInputFiles({
    name: "damaged.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("not-a-PDF"),
  });
  await r.getByRole("button", { name: "Recognize on device" }).click();
  await expect(
    r.getByRole("button", { name: "Recognize on device" }),
  ).toBeEnabled();
  await expect(corrected).toHaveValue("25. Қазақстандағы экотуризмнің дамуы");
  await r.getByRole("button", { name: "Подтвердить личную структуру" }).click();
  const current = r.getByLabel("Текущая тема личного плана");
  await expect(current).toHaveValue("");
  await current.selectOption("25. Қазақстандағы экотуризмнің дамуы");
  await expect(current).toHaveValue("25. Қазақстандағы экотуризмнің дамуы");
  expect(external).toEqual([]);
});
