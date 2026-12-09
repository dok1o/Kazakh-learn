import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { recordingUrl, recordingsFor, RECORDED_WORD_COUNT } from "./wordAudio";

const WORDS = "Алма · Алматы · Алматыданмын · Анда · Арнур · Астана · Астанаданмын · атым · Ағылшынша · Базар · Бар · Беріңізші · Бес · Бір · Бүгін · Бұл · Дос · достар · Дүкен · Дәмді · Екі · Ел · Жақсы · Жаңа · Жоқ. · Иә · Кешіріңіз · Кітап · кітаптар · Күн · Мектеп · мектептер · Мен · Менің · Мұғалім · мұғаліммін · Нан · Не? · Ол · Он · Орысша · Осында · Отандас · Рақмет · Сабақ · Сен · Студент · студентпін · Су · Сіз · Сәлем · Сөз · сөздер · Сөйлеу · Тамақ · Тау · Тіл · Төрт · Шай · Қазақстан · Қазақша · Қайда? · Қайдансыз? · Қала · қалалар · Қанша? · Қаһарман · Қызық · Үй · үйлер · Үйрену · Үлкен · Үш · Ұл · Әдемі · Өте".split(" · ");

describe("recorded word audio", () => {
  it("has a recording file for every listed word", () => {
    expect(RECORDED_WORD_COUNT).toBe(WORDS.length);
    for (const w of WORDS) {
      const url = recordingUrl(w);
      expect(url, w).not.toBeNull();
      expect(existsSync(join(process.cwd(), "public", url!)), w).toBe(true);
    }
  });
  it("ignores case and punctuation", () => {
    expect(recordingUrl("Сәлем!")).toBe(recordingUrl("сәлем"));
    expect(recordingUrl("Жоқ")).toBe(recordingUrl("Жоқ."));
    expect(recordingUrl("не")).toBe(recordingUrl("Не?"));
  });
  it("keeps Қ/К and other special letters distinct", () => {
    expect(recordingUrl("Кала")).toBeNull();
    expect(recordingUrl("Сез")).toBeNull();
  });
  it("plays word pairs from recordings, but not sentences", () => {
    expect(recordingsFor("қала → қалалар")).toEqual([recordingUrl("қала"), recordingUrl("қалалар")]);
    expect(recordingsFor("кітап, кітаптар")).toHaveLength(2);
    expect(recordingsFor("Алматы — үлкен қала.")).toBeNull();
    expect(recordingsFor("Сәлеметсіз бе")).toBeNull();
  });
});
