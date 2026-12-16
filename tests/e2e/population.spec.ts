import { test, expect } from "@playwright/test";
import { knowledgeBase } from "../../src/modules/curriculum-engine/knowledge-base";
import { exerciseBank } from "../../src/modules/curriculum-engine/exercise-bank";

test("every basic material launches; answers and writing resume independently of school position", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.locator(".direction").nth(1).getByRole("button").click();
  const library = page.getByLabel("TIL тілдік негіздер", { exact: true });
  await library.locator("summary").first().click();
  const selector = library.getByRole("combobox");
  const available = knowledgeBase.filter((u) =>
    exerciseBank.some(
      (q) => q.knowledgeId === u.id && q.type !== "comprehension",
    ),
  );
  expect(available.length).toBeGreaterThan(90);
  for (const unit of available) {
    await selector.selectOption(unit.id);
    await expect(library.getByRole("heading", { level: 2 })).toHaveText(
      unit.label,
    );
    await expect(library.getByRole("article")).toContainText(unit.explanation);
    await expect(library.getByRole("radio").first()).toBeVisible();
  }
  await selector.selectOption("question-particle");
  await library.getByRole("radio").first().check();
  await expect(library.getByRole("status")).toContainText("Дұрыс");
  await library
    .getByRole("textbox")
    .last()
    .fill("Бұл домбыра ма? Ма шылауы бөлек жазылады.");
  await page.reload();
  await page.locator(".direction").nth(1).getByRole("button").click();
  await library.locator("summary").first().click();
  await expect(selector).toHaveValue("question-particle");
  await expect(library.getByRole("radio").first()).toBeChecked();
  await expect(library.getByRole("textbox").last()).toContainText(
    "Бұл домбыра ма?",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("private native recording is opt-in cached, speed controlled, restored and deleted", async ({
  page,
}) => {
  const open = async () => {
    await page.locator(".direction").nth(1).getByRole("button").click();
    const region = page.getByRole("region", {
      name: "Школьные уроки TIL",
      exact: true,
    });
    await region
      .getByLabel("Подтверждённая тема учебника")
      .selectOption("tb11-p2-5");
    await region
      .getByText("Kazakh audio / personal native-speaker recording", {
        exact: true,
      })
      .click();
    return region;
  };
  await page.goto("/");
  let r = await open();
  const wav = Buffer.alloc(244);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(236, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(8000, 24);
  wav.writeUInt32LE(16000, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(200, 40);
  await r
    .getByLabel("Permitted native-speaker recording (on this device only)", {
      exact: true,
    })
    .setInputFiles({ name: "test.wav", mimeType: "audio/wav", buffer: wav });
  await expect(
    r.getByRole("button", { name: "Save recording locally", exact: true }),
  ).toBeDisabled();
  await r
    .getByRole("checkbox", {
      name: "I have permission to keep this recording on this device for this text",
    })
    .check();
  await r
    .getByRole("button", { name: "Save recording locally", exact: true })
    .click();
  await expect(r).toContainText("Recording saved on this device");
  await r.getByLabel("Playback speed").fill("1.2");
  await expect
    .poll(() =>
      r.locator("audio").evaluate((a: HTMLAudioElement) => a.playbackRate),
    )
    .toBe(1.2);
  await page.reload();
  r = await open();
  await expect(r.locator("audio")).toHaveAttribute("src", /^blob:/);
  await r
    .getByRole("button", { name: "Delete saved recording", exact: true })
    .click();
  await expect(r.locator("audio")).toHaveCount(0);
  await page.reload();
  r = await open();
  await expect(r.locator("audio")).toHaveCount(0);
});

test("teacher review comments persist, revisions invalidate local attestation, export is readable", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "I’m a teacher", exact: false })
    .click();
  await page.getByRole("button", { name: "New lesson", exact: true }).click();
  const panel = page.getByLabel("Материалды тексеру", { exact: true });
  await panel.locator("summary").first().click();
  const note = panel.getByRole("textbox");
  await note.fill("Қазақша мысалды тексеріңіз.");
  await panel.getByRole("button", { name: /Передать на проверку/ }).click();
  await expect(panel.getByRole("status")).toHaveText("awaiting-review");
  await note.fill("Жауапты нақтылау керек.");
  await panel.getByRole("button", { name: /Запросить доработку/ }).click();
  await expect(panel.getByRole("status")).toHaveText("changes-requested");
  await note.fill("Жергілікті тексеру; ресми мақұлдау емес.");
  await panel
    .getByRole("button", { name: /Подтвердить локальную проверку/ })
    .click();
  await expect(panel.getByRole("status")).toHaveText(
    "locally-reviewed-not-published",
  );
  await page.getByLabel("Title", { exact: true }).fill("Жаңартылған тақырып");
  await expect(panel.getByRole("status")).toHaveText("changed-since-review");
  const download = page.waitForEvent("download");
  await panel
    .getByRole("button", { name: /Экспорт для преподавателя/ })
    .click();
  expect((await download).suggestedFilename()).toMatch(/\.md$/);
  await page.getByRole("button", { name: "Save version", exact: true }).click();
  await page.reload();
  await page
    .getByRole("button", { name: "I’m a teacher", exact: false })
    .click();
  await page.getByRole("button", { name: /Жаңартылған тақырып/ }).click();
  await panel.locator("summary").first().click();
  await expect(panel).toContainText("Жауапты нақтылау керек.");
  await expect(panel.getByRole("status")).toHaveText("changed-since-review");
});

test("newly sourced STEM language edition opens its own scientific-style material", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".direction").nth(1).getByRole("button").click();
  const card = page
    .locator("article")
    .filter({ hasText: "Т. Ермекова" })
    .filter({ hasText: "11 GRADE" })
    .filter({ hasText: "STEM" });
  await card
    .getByRole("button", { name: "Select textbook", exact: true })
    .click();
  const r = page.getByRole("region", {
    name: "Школьные уроки TIL",
    exact: true,
  });
  await r
    .getByLabel("Подтверждённая тема учебника")
    .selectOption("arman11-stem-founders");
  await expect(r.getByRole("article")).toContainText(
    "Керей мен Жәнібек туралы",
  );
  await r
    .getByText("Lesson Factory: опоры и целевая практика", { exact: true })
    .click();
  await expect(r).toContainText("Ғылыми баяндау");
  await expect(r).toContainText("978-601-318-295-7");
});

test("Kazakh school planner, teacher studio, room notices and OCR controls use Kazakh copy", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(() =>
    localStorage.setItem("til-state-v2", JSON.stringify({ locale: "kk" })),
  );
  await page.goto("/");
  await page.locator(".direction").nth(1).getByRole("button").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Мектептегі қазақ тілі",
  );
  await expect(
    page.getByRole("button", {
      name: "Өзіндік жұмыс жоспарын құру",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByLabel("Каталог сыныбы", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByLabel("Жаттығудың тірек дағдысы", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Өз оқулығыңыз. Өз бастау нүктеңіз.",
      exact: true,
    }),
  ).toBeVisible();
  const r = page.getByRole("region", {
    name: "Школьные уроки TIL",
    exact: true,
  });
  await r
    .getByRole("button", { name: "Моё оглавление / программа учителя" })
    .click();
  await r
    .getByText("Мазмұнның фотосы не PDF — құрылғыда тану", { exact: true })
    .click();
  await expect(
    r.getByRole("button", { name: "Құрылғыда тану", exact: true }),
  ).toBeDisabled();
  await page
    .getByRole("combobox", { name: "Бөлімдер", exact: true })
    .selectOption("studio");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Мұғалімнің жұмыс кеңістігі.",
  );
  await page.getByRole("button", { name: "Жаңа сабақ", exact: true }).click();
  await expect(page.getByLabel("Тақырып", { exact: true })).toHaveValue(
    "Жаңа сабақ",
  );
  await expect(
    page.getByRole("button", { name: "Нұсқаны сақтау", exact: true }),
  ).toBeVisible();
});
