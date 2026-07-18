import vocabularyData from "@/data/vocab-db.json";
import type { VocabularyEntry } from "./types";

export const DAILY_WORD_COUNT = 40;
export const DAILY_HARD_WORD_COUNT = 20;

const vocabulary = vocabularyData as VocabularyEntry[];

function hashText(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededShuffle<T>(items: T[], seedText: string) {
  const result = [...items];
  let seed = hashText(seedText) || 1;
  const random = () => {
    seed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    seed ^= seed + Math.imul(seed ^ (seed >>> 7), 61 | seed);
    return ((seed ^ (seed >>> 14)) >>> 0) / 4294967296;
  };

  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function millisecondsUntilNextLocalDay(date = new Date()) {
  const nextMidnight = new Date(date);
  nextMidnight.setDate(nextMidnight.getDate() + 1);
  nextMidnight.setHours(0, 0, 0, 0);
  return Math.max(1, nextMidnight.getTime() - date.getTime());
}

export function getDailyVocabulary(dateKey: string) {
  const hard = seededShuffle(
    vocabulary.filter((entry) => entry.tier === 2),
    `${dateKey}:hard`,
  ).slice(0, DAILY_HARD_WORD_COUNT);
  const standard = seededShuffle(
    vocabulary.filter((entry) => entry.tier === 1),
    `${dateKey}:standard`,
  ).slice(0, DAILY_WORD_COUNT - hard.length);
  return seededShuffle([...hard, ...standard], `${dateKey}:daily`);
}

export function getMeaningVocabulary(words: VocabularyEntry[]) {
  return words.filter((entry) => entry.tier === 2);
}

export function getMeaningChoices(entry: VocabularyEntry, words: VocabularyEntry[]) {
  const distractors = seededShuffle(
    words.filter((candidate) => candidate.id !== entry.id && candidate.gloss !== entry.gloss),
    `${entry.id}:choices`,
  )
    .slice(0, 3)
    .map((candidate) => candidate.gloss);
  return seededShuffle([entry.gloss, ...distractors], `${entry.id}:answers`);
}

export function isSpellingCorrect(given: string, expected: string) {
  return given.trim().toLocaleLowerCase("en-US") === expected.trim().toLocaleLowerCase("en-US");
}

export function getVocabularySize() {
  return vocabulary.length;
}
