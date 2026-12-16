import { expect, it } from "vitest";
import { dict, kk } from "./i18n";
import { strings } from "./product-i18n";
import { editorialStrings } from "./editorial-i18n";
import { learningStrings } from "./learning-i18n";
it("registered interface dictionaries have all locale keys and nonempty translations", () => {
  expect(Object.keys(kk).sort()).toEqual(Object.keys(dict.en).sort());
  expect(Object.keys(dict.ru).sort()).toEqual(Object.keys(dict.en).sort());
  for (const values of [dict.en, dict.ru, kk])
    for (const value of Object.values(values))
      expect(value.trim().length).toBeGreaterThan(0);
  for (const values of [
    ...Object.values(strings),
    ...Object.values(learningStrings),
    ...Object.values(editorialStrings),
  ]) {
    expect(values).toHaveLength(3);
    for (const value of values) expect(value.trim().length).toBeGreaterThan(0);
  }
});
// This deliberately does not assert that inline JSX outside these dictionaries
// has been translated. Dictionary completeness != platform-wide localization.
