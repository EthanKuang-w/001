import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { ReadingStudyDay, ReadingVocabularyIndex } from "../types";

const contentDirectory = path.join(process.cwd(), "public", "content", "reading-vocabulary");
const readJson = <T,>(file: string): T => JSON.parse(fs.readFileSync(path.join(contentDirectory, file), "utf8"));

describe("reading vocabulary local course", () => {
  const index = readJson<ReadingVocabularyIndex>("index.json");
  const days = Array.from({ length: 20 }, (_, index) => readJson<ReadingStudyDay>(`study-day-${String(index + 1).padStart(2, "0")}.json`));
  const sources = days.flatMap((day) => day.sourceDays);
  const words = sources.flatMap((source) => source.vocabulary);

  it("compresses all 60 source days into 20 study days", () => {
    expect(index.studyDayCount).toBe(20);
    expect(days).toHaveLength(20);
    expect(sources).toHaveLength(60);
    expect(sources.map((source) => source.originalDay)).toEqual(Array.from({ length: 60 }, (_, index) => index + 1));
    expect(days.every((day) => day.sourceDays.length === 3)).toBe(true);
  });

  it("keeps the index totals and required card fields consistent", () => {
    expect(words).toHaveLength(index.vocabularyOccurrenceCount);
    expect(new Set(words.map((word) => word.canonicalWord.toLowerCase())).size).toBe(index.uniqueWordCount);
    expect(words.every((word) => word.id && word.word && word.definition && word.meanings.length)).toBe(true);
  });

  it("contains no duplicate word-and-definition pair within a source day", () => {
    for (const source of sources) {
      const keys = source.vocabulary.map((word) => `${word.canonicalWord}|${word.definition}`.toLowerCase());
      expect(new Set(keys).size, `duplicate in source day ${source.originalDay}`).toBe(keys.length);
    }
  });

  it("repairs special table and joined-line vocabulary", () => {
    const source45 = sources.find((source) => source.originalDay === 45)!;
    expect(source45.vocabulary.map((word) => word.word)).toContain("judge");
    expect(source45.vocabulary.map((word) => word.word)).toContain("deceive");
    expect(sources.find((source) => source.originalDay === 42)?.vocabulary).toHaveLength(32);
    expect(sources.find((source) => source.originalDay === 52)?.vocabulary).toHaveLength(32);
  });
});

