import { describe, expect, it } from "vitest";
import {
  DAILY_HARD_WORD_COUNT,
  DAILY_WORD_COUNT,
  getDailyVocabulary,
  getMeaningChoices,
  getMeaningVocabulary,
  isSpellingCorrect,
} from "../daily-vocabulary";

describe("daily vocabulary selection", () => {
  it("returns the same 40 unique words for the same date", () => {
    const first = getDailyVocabulary("2026-07-17");
    const second = getDailyVocabulary("2026-07-17");

    expect(first).toHaveLength(DAILY_WORD_COUNT);
    expect(new Set(first.map((entry) => entry.id)).size).toBe(DAILY_WORD_COUNT);
    expect(second.map((entry) => entry.id)).toEqual(first.map((entry) => entry.id));
  });

  it("includes 20 hard words for meaning practice", () => {
    const hardWords = getMeaningVocabulary(getDailyVocabulary("2026-07-17"));
    expect(hardWords).toHaveLength(DAILY_HARD_WORD_COUNT);
    expect(hardWords.every((entry) => entry.tier === 2)).toBe(true);
  });

  it("builds four distinct choices including the correct meaning", () => {
    const hardWords = getMeaningVocabulary(getDailyVocabulary("2026-07-17"));
    const choices = getMeaningChoices(hardWords[0], hardWords);
    expect(choices).toHaveLength(4);
    expect(new Set(choices).size).toBe(4);
    expect(choices).toContain(hardWords[0].gloss);
  });
});

describe("spelling comparison", () => {
  it("ignores case and surrounding whitespace", () => {
    expect(isSpellingCorrect("  Accommodation ", "accommodation")).toBe(true);
  });

  it("does not accept a misspelling", () => {
    expect(isSpellingCorrect("acommodation", "accommodation")).toBe(false);
  });
});
