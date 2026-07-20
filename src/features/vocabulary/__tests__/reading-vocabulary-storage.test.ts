import { beforeEach, describe, expect, it } from "vitest";
import { appendResponse, emptyProgress, readProgress, readResponses, READING_PROGRESS_KEY, READING_RESPONSES_KEY, restartSession, saveSession, sessionKey } from "../storage";

class MemoryStorage {
  private values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
  removeItem(key: string) { this.values.delete(key); }
  clear() { this.values.clear(); }
}

describe("reading vocabulary storage", () => {
  const localStorage = new MemoryStorage();
  beforeEach(() => {
    localStorage.clear();
    Object.assign(globalThis, { localStorage, window: { dispatchEvent: () => true } });
  });

  it("keeps its own versioned keys", () => {
    expect(READING_PROGRESS_KEY).toBe("ielts-reading-vocabulary-progress-v1");
    expect(READING_RESPONSES_KEY).toBe("ielts-reading-vocabulary-responses-v1");
    expect(emptyProgress()).toEqual({ schemaVersion: 1, sessions: {} });
  });

  it("restores a revealed unknown card after refresh", () => {
    saveSession({ studyDay: 1, sourceDayId: "source-day-01", cardIndex: 4, completed: false, pendingUnknownWordId: "word-5", updatedAt: "2026-07-19T00:00:00.000Z" });
    expect(readProgress().sessions[sessionKey(1, "source-day-01")].pendingUnknownWordId).toBe("word-5");
  });

  it("appends descriptions and ignores duplicate ids", () => {
    const response = { id: "one", studyDay: 1, sourceDayId: "source-day-01", wordId: "word-1", canonicalWord: "sample", word: "sample", response: "described" as const, description: "an example", createdAt: "2026-07-19T00:00:00.000Z" };
    appendResponse(response); appendResponse(response);
    expect(readResponses()).toEqual([response]);
  });

  it("restarts only the selected reading session", () => {
    localStorage.setItem(READING_PROGRESS_KEY, JSON.stringify({ schemaVersion: 1, sessions: { "1:source-day-01": { studyDay: 1 }, "1:source-day-02": { studyDay: 1 } } }));
    restartSession(1, "source-day-01");
    expect(readProgress().sessions["1:source-day-01"]).toBeUndefined();
    expect(readProgress().sessions["1:source-day-02"]).toBeDefined();
  });
});
