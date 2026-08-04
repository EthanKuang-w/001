import { getProgressStore } from "@/store/persistence";
import type { ReadingProgressState, ReadingResponse, SessionProgress } from "./types";

// 云优先 + 本地兜底：与改写训练走同一条 CloudFirstStore 管道（/api/state -> Neon）。
export const READING_PROGRESS_KEY = "progress:reading-vocabulary";
export const READING_RESPONSES_KEY = "progress:reading-vocabulary-responses";
export const READING_STORAGE_EVENT = "ielts-reading-vocabulary-storage";

export const emptyProgress = (): ReadingProgressState => ({ schemaVersion: 1, sessions: {} });

export function sessionKey(studyDay: number, sourceDayId: string) {
  return `${studyDay}:${sourceDayId}`;
}

export async function readProgress(): Promise<ReadingProgressState> {
  const { value } = await getProgressStore().read<ReadingProgressState>(READING_PROGRESS_KEY, emptyProgress());
  if (value?.schemaVersion === 1 && value.sessions && typeof value.sessions === "object") return value;
  return emptyProgress();
}

export async function readResponses(): Promise<ReadingResponse[]> {
  const { value } = await getProgressStore().read<ReadingResponse[]>(READING_RESPONSES_KEY, []);
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is ReadingResponse =>
    item && typeof item.id === "string" && typeof item.wordId === "string" &&
    (item.response === "described" || item.response === "unknown")
  );
}

function signalStorageChange() {
  window.dispatchEvent(new Event(READING_STORAGE_EVENT));
}

export async function saveSession(next: SessionProgress) {
  const state = await readProgress();
  state.sessions[sessionKey(next.studyDay, next.sourceDayId)] = next;
  await getProgressStore().write(READING_PROGRESS_KEY, state);
  signalStorageChange();
}

export async function restartSession(studyDay: number, sourceDayId: string) {
  const state = await readProgress();
  delete state.sessions[sessionKey(studyDay, sourceDayId)];
  await getProgressStore().write(READING_PROGRESS_KEY, state);
  signalStorageChange();
}

export async function appendResponse(response: ReadingResponse) {
  const responses = await readResponses();
  if (!responses.some((item) => item.id === response.id)) responses.push(response);
  await getProgressStore().write(READING_RESPONSES_KEY, responses);
  signalStorageChange();
}

export async function getReadingStats() {
  const progress = await readProgress();
  const responses = await readResponses();
  const sessions = Object.values(progress.sessions);
  return {
    completedSessions: sessions.filter((session) => session.completed).length,
    describedCount: responses.filter((response) => response.response === "described").length,
    unknownCount: responses.filter((response) => response.response === "unknown").length,
    totalResponses: responses.length,
  };
}

