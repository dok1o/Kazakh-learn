import { describe, it, expect } from "vitest";
import { importQmj, importKtj, parseTsv, planTsv } from "./plan-import";
describe("private spreadsheet teaching plans", () => {
  it("parses quoted multiline cells, BOM, CRLF and escaped quotes without losing content", () => {
    expect(
      parseTsv('\uFEFFStage\tContent\tMinutes\r\nOpening\t"Read\n""city"""\t5'),
    ).toEqual([
      ["Stage", "Content", "Minutes"],
      ["Opening", 'Read\n"city"', "5"],
    ]);
  });
  it("builds a new unapproved editable ҚМЖ, not graded or listening material", () => {
    const text =
      "Кезең\tМазмұн\tМинут\nКіріспе\tМәтінге сұрақ қой.\t5\nОқылым\tМәтінді талда.\t10";
    const a = importQmj(
        text,
        "Тіл мәдениеті",
        10,
        "Мәтіннің мақсатын түсіндір.",
      ),
      b = importQmj(text, "Тіл мәдениеті", 10, "Мәтіннің мақсатын түсіндір.");
    expect(a.id).not.toBe(b.id);
    expect(a.status).toBe("draft");
    expect(a.blocks).toHaveLength(2);
    expect(
      a.blocks.every((x) => x.kind === "reading" && !x.accepted.length),
    ).toBe(true);
  });
  it("imports and roundtrips КТЖ objectives/hours/quarters without inferred official codes", () => {
    const p = importKtj(
      "Тема\tЦель\tЧасы\tЧетверть\nҚала\tДәлелді жауап жаз.\t1,5\t2",
      "Жеке жоспар",
      7,
    );
    expect(p.rows[0].hours).toBe(1.5);
    expect(importKtj(planTsv(p), p.title, p.grade)).toEqual(p);
  });
  it("rejects malformed, duplicate/missing/unknown headers and invalid bounded values", () => {
    for (const text of [
      "Stage\tContent\tMinutes\nA\tB",
      'Stage\tContent\tMinutes\nA\t"B\t5',
      "Stage\tContent\tMinutes\nA\tB\t0",
      "Stage\tStage\tMinutes\nA\tB\t5",
      "Stage\tContent\tCode\nA\tB\t5",
    ])
      expect(() => importQmj(text, "Title", 7, "Goal")).toThrow();
    expect(() =>
      importKtj("Topic\tObjective\tHours\tQuarter\nA\tB\t2\t5", "Title", 7),
    ).toThrow();
    expect(() => parseTsv("қ".repeat(100001))).toThrow("size");
  });
  it("neutralises spreadsheet formulas in exported user-controlled cells", () => {
    const p = importKtj(
      "Topic\tObjective\tHours\tQuarter\n=HYPERLINK()\t+1+1\t1\t1",
      "Plan",
      7,
    );
    expect(planTsv(p)).toContain("'=HYPERLINK()");
    expect(planTsv(p)).toContain("'+1+1");
  });
});
