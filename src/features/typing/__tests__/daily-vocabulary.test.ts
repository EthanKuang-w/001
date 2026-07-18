import { describe, expect, it } from "vitest";
import {
  DAILY_HARD_WORD_COUNT,
  DAILY_WORD_COUNT,
  getDailyVocabulary,
  getMeaningChoices,
  getMeaningVocabulary,
  isSpellingCorrect,
  millisecondsUntilNextLocalDay,
} from "../daily-vocabulary";
import { parseStoredProgress } from "../useDailyVocabulary";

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

describe("local day boundaries", () => {
  it("calculates the next midnight using local calendar time", () => {
    const almostMidnight = new Date(2026, 6, 18, 23, 59, 59, 500);
    expect(millisecondsUntilNextLocalDay(almostMidnight)).toBe(500);
  });
});

describe("stored progress validation", () => {
  const attempt = {
    wordId: "v1",
    word: "tenant",
    given: "tenant",
    expected: "tenant",
    correct: true,
  };

  it("rejects corrupt and wrong-date progress", () => {
    expect(parseStoredProgress("not-json", "2026-07-18", 40, 20)).toBeNull();
    expect(parseStoredProgress(JSON.stringify({ date: "2026-07-17" }), "2026-07-18", 40, 20)).toBeNull();
  });

  it("restores a submitted answer before Continue is clicked", () => {
    const stored = JSON.stringify({
      date: "2026-07-18",
      dictation: { index: 0, attempts: [], completed: false, pendingAttempt: attempt },
      meaning: { index: 0, attempts: [], completed: false },
    });
    const parsed = parseStoredProgress(stored, "2026-07-18", 40, 20);
    expect(parsed?.dictation.pendingAttempt).toEqual(attempt);
    expect(parsed?.dictation.index).toBe(0);
  });

  it("derives the index from valid attempts instead of trusting stored counters", () => {
    const stored = JSON.stringify({
      date: "2026-07-18",
      dictation: { index: 99, attempts: [attempt], completed: true },
      meaning: { index: 0, attempts: [], completed: false },
    });
    const parsed = parseStoredProgress(stored, "2026-07-18", 40, 20);
    expect(parsed?.dictation.index).toBe(1);
    expect(parsed?.dictation.completed).toBe(false);
  });
});
