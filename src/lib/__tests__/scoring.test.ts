import { describe, expect, it } from "vitest";
import { clampTargetBand, countWords, writingXp, XP_WRITING_TARGET_MET, XP_WRITING_TARGET_MISSED } from "@/lib/scoring";

describe("countWords", () => {
  it("counts words separated by whitespace", () => {
    expect(countWords("hello world")).toBe(2);
    expect(countWords("  hello   world  ")).toBe(2);
  });

  it("returns 0 for empty or whitespace-only text", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("   ")).toBe(0);
  });

  it("counts a single word as 1", () => {
    expect(countWords("hello")).toBe(1);
  });
});

describe("writingXp", () => {
  it("awards the full XP when the word count meets the target", () => {
    expect(writingXp(150, 150)).toBe(XP_WRITING_TARGET_MET);
    expect(writingXp(200, 150)).toBe(XP_WRITING_TARGET_MET);
  });

  it("awards the reduced XP when the word count falls short", () => {
    expect(writingXp(149, 150)).toBe(XP_WRITING_TARGET_MISSED);
    expect(writingXp(0, 150)).toBe(XP_WRITING_TARGET_MISSED);
  });
});

describe("clampTargetBand", () => {
  it("clamps below the 5.0 floor", () => {
    expect(clampTargetBand(3)).toBe(5);
    expect(clampTargetBand(4.9)).toBe(5);
  });

  it("clamps above the 9.0 ceiling", () => {
    expect(clampTargetBand(9.5)).toBe(9);
    expect(clampTargetBand(20)).toBe(9);
  });

  it("rounds to the nearest 0.1 within range", () => {
    expect(clampTargetBand(7.05)).toBe(7.1);
    expect(clampTargetBand(6.94)).toBe(6.9);
  });

  it("passes through valid 0.5-step values unchanged", () => {
    expect(clampTargetBand(7)).toBe(7);
    expect(clampTargetBand(7.5)).toBe(7.5);
  });
});
