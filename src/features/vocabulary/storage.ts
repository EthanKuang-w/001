import type { ReadingProgressState, ReadingResponse, SessionProgress } from "./types";

export const READING_PROGRESS_KEY = "ielts-reading-vocabulary-progress-v1";
export const READING_RESPONSES_KEY = "ielts-reading-vocabulary-responses-v1";
export const READING_STORAGE_EVENT = "ielts-reading-vocabulary-storage";

export const emptyProgress = (): ReadingProgressState => ({ schemaVersion: 1, sessions: {} });

export function sessionKey(studyDay: number, sourceDayId: string) {
  return `${studyDay}:${sourceDayId}`;
}

export function readProgress(): ReadingProgressState {
  if (typeof window === "undefined") return emptyProgress();
  try {
    const value = JSON.parse(localStorage.getItem(READING_PROGRESS_KEY) || "null");
    if (value?.schemaVersion === 1 && value.sessions && typeof value.sessions === "object") return value;
  } catch {}
  return emptyProgress();
}

export function readResponses(): ReadingResponse[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(localStorage.getItem(READING_RESPONSES_KEY) || "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is ReadingResponse =>
      item && typeof item.id === "string" && typeof item.wordId === "string" &&
      (item.response === "described" || item.response === "unknown")
    );
  } catch {}
  return [];
}

function signalStorageChange() {
  window.dispatchEvent(new Event(READING_STORAGE_EVENT));
}

export function saveSession(next: SessionProgress) {
  const state = readProgress();
  state.sessions[sessionKey(next.studyDay, next.sourceDayId)] = next;
  localStorage.setItem(READING_PROGRESS_KEY, JSON.stringify(state));
  signalStorageChange();
}

export function restartSession(studyDay: number, sourceDayId: string) {
  const state = readProgress();
  delete state.sessions[sessionKey(studyDay, sourceDayId)];
  localStorage.setItem(READING_PROGRESS_KEY, JSON.stringify(state));
  signalStorageChange();
}

export function appendResponse(response: ReadingResponse) {
  const responses = readResponses();
  if (!responses.some((item) => item.id === response.id)) responses.push(response);
  localStorage.setItem(READING_RESPONSES_KEY, JSON.stringify(responses));
  signalStorageChange();
}

export function getReadingStats() {
  const progress = readProgress();
  const responses = readResponses();
  const sessions = Object.values(progress.sessions);
  return {
    completedSessions: sessions.filter((session) => session.completed).length,
    describedCount: responses.filter((response) => response.response === "described").length,
    unknownCount: responses.filter((response) => response.response === "unknown").length,
    totalResponses: responses.length,
  };
}

