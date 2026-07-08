import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatCountdown, getDaysUntilExam, getScheduleTodayIndex } from "@/lib/date";

describe("formatCountdown", () => {
  it("pads seconds under 10 with a leading zero", () => {
    expect(formatCountdown(65)).toBe("1:05");
  });

  it("does not pad seconds at or above 10", () => {
    expect(formatCountdown(600)).toBe("10:00");
    expect(formatCountdown(75)).toBe("1:15");
  });

  it("handles zero", () => {
    expect(formatCountdown(0)).toBe("0:00");
  });
});

describe("getDaysUntilExam (EXAM_DATE_STR is 2026-09-13)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("counts down correctly from a fixed date before the exam", () => {
    vi.setSystemTime(new Date("2026-09-01T00:00:00"));
    expect(getDaysUntilExam()).toBe(12);
  });

  it("returns 0 on exam day itself", () => {
    vi.setSystemTime(new Date("2026-09-13T08:00:00"));
    expect(getDaysUntilExam()).toBe(0);
  });

  it("never goes negative after the exam date has passed", () => {
    vi.setSystemTime(new Date("2026-09-20T00:00:00"));
    expect(getDaysUntilExam()).toBe(0);
  });
});

describe("getScheduleTodayIndex", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("maps Monday to index 0 and Sunday to index 6 (matching WEEKDAY_LABELS_CN order)", () => {
    // 2026-07-06 is a Monday.
    vi.setSystemTime(new Date("2026-07-06T12:00:00"));
    expect(getScheduleTodayIndex()).toBe(0);

    // 2026-07-12 is a Sunday.
    vi.setSystemTime(new Date("2026-07-12T12:00:00"));
    expect(getScheduleTodayIndex()).toBe(6);
  });
});
