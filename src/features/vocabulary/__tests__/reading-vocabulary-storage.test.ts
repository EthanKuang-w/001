import { beforeEach, describe, expect, it, vi } from "vitest";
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
    // 云端不可用（fetch 失败）时，CloudFirstStore 会回落到本地缓存，行为与之前纯本地版一致。
    Object.assign(globalThis, { localStorage, window: { localStorage, dispatchEvent: () => true } });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network disabled in test")));
  });

  it("keeps its own versioned keys", () => {
    expect(READING_PROGRESS_KEY).toBe("progress:reading-vocabulary");
    expect(READING_RESPONSES_KEY).toBe("progress:reading-vocabulary-responses");
    expect(emptyProgress()).toEqual({ schemaVersion: 1, sessions: {} });
  });

  it("restores a revealed unknown card after refresh", async () => {
    await saveSession({ studyDay: 1, sourceDayId: "source-day-01", cardIndex: 4, completed: false, pendingUnknownWordId: "word-5", updatedAt: "2026-07-19T00:00:00.000Z" });
    const progress = await readProgress();
    expect(progress.sessions[sessionKey(1, "source-day-01")].pendingUnknownWordId).toBe("word-5");
  });

  it("appends descriptions and ignores duplicate ids", async () => {
    const response = { id: "one", studyDay: 1, sourceDayId: "source-day-01", wordId: "word-1", canonicalWord: "sample", word: "sample", response: "described" as const, description: "an example", createdAt: "2026-07-19T00:00:00.000Z" };
    await appendResponse(response); await appendResponse(response);
    expect(await readResponses()).toEqual([response]);
  });

  it("restarts only the selected reading session", async () => {
    await saveSession({ studyDay: 1, sourceDayId: "source-day-01", cardIndex: 1, completed: false, pendingUnknownWordId: null, updatedAt: "2026-07-19T00:00:00.000Z" });
    await saveSession({ studyDay: 1, sourceDayId: "source-day-02", cardIndex: 1, completed: false, pendingUnknownWordId: null, updatedAt: "2026-07-19T00:00:00.000Z" });
    await restartSession(1, "source-day-01");
    const progress = await readProgress();
    expect(progress.sessions["1:source-day-01"]).toBeUndefined();
    expect(progress.sessions["1:source-day-02"]).toBeDefined();
  });
});
