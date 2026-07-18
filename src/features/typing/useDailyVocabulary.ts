"use client";

import { useEffect, useMemo, useState } from "react";
import {
  getDailyVocabulary,
  getLocalDateKey,
  getMeaningVocabulary,
  millisecondsUntilNextLocalDay,
} from "./daily-vocabulary";
import type {
  DailyVocabularyProgress,
  ModeProgress,
  TrainingMode,
  VocabularyAttempt,
} from "./types";

const STORAGE_PREFIX = "ielts-daily-vocabulary-v2";
const LEGACY_STORAGE_PREFIX = "ielts-daily-vocabulary-v1";

function emptyMode(): ModeProgress {
  return { index: 0, attempts: [], completed: false };
}

function createProgress(date: string): DailyVocabularyProgress {
  return { date, dictation: emptyMode(), meaning: emptyMode() };
}

function isAttempt(value: unknown): value is VocabularyAttempt {
  if (!value || typeof value !== "object") return false;
  const attempt = value as Record<string, unknown>;
  return (
    typeof attempt.wordId === "string" &&
    typeof attempt.word === "string" &&
    typeof attempt.given === "string" &&
    typeof attempt.expected === "string" &&
    typeof attempt.correct === "boolean"
  );
}

function sanitizeMode(value: unknown, total: number): ModeProgress {
  if (!value || typeof value !== "object") return emptyMode();
  const candidate = value as Record<string, unknown>;
  const attempts = Array.isArray(candidate.attempts) ? candidate.attempts.filter(isAttempt).slice(0, total) : [];
  const index = attempts.length;
  const pendingAttempt = index < total && isAttempt(candidate.pendingAttempt) ? candidate.pendingAttempt : undefined;
  return { index, attempts, completed: index >= total, ...(pendingAttempt ? { pendingAttempt } : {}) };
}

export function parseStoredProgress(
  raw: string | null,
  date: string,
  dictationTotal: number,
  meaningTotal: number,
): DailyVocabularyProgress | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Record<string, unknown>;
    if (!value || typeof value !== "object" || value.date !== date) return null;
    return {
      date,
      dictation: sanitizeMode(value.dictation, dictationTotal),
      meaning: sanitizeMode(value.meaning, meaningTotal),
    };
  } catch {
    return null;
  }
}

function useLocalDateKey() {
  const [dateKey, setDateKey] = useState(() => getLocalDateKey());

  useEffect(() => {
    let midnightTimer = 0;

    const checkDate = () => {
      setDateKey((current) => {
        const next = getLocalDateKey();
        return next === current ? current : next;
      });
    };
    const scheduleMidnightCheck = () => {
      window.clearTimeout(midnightTimer);
      midnightTimer = window.setTimeout(() => {
        checkDate();
        scheduleMidnightCheck();
      }, millisecondsUntilNextLocalDay() + 250);
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") checkDate();
    };

    scheduleMidnightCheck();
    window.addEventListener("focus", checkDate);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.clearTimeout(midnightTimer);
      window.removeEventListener("focus", checkDate);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return dateKey;
}

export function useDailyVocabulary() {
  const dateKey = useLocalDateKey();
  const words = useMemo(() => getDailyVocabulary(dateKey), [dateKey]);
  const meaningWords = useMemo(() => getMeaningVocabulary(words), [words]);
  const storageKey = `${STORAGE_PREFIX}:${dateKey}`;
  const legacyStorageKey = `${LEGACY_STORAGE_PREFIX}:${dateKey}`;
  const [hydrated, setHydrated] = useState(false);
  const [progress, setProgress] = useState<DailyVocabularyProgress>(() => createProgress(dateKey));

  function persist(next: DailyVocabularyProgress) {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Training remains usable in memory when storage is disabled or full.
    }
  }

  useEffect(() => {
    setHydrated(false);
    let next = createProgress(dateKey);
    try {
      const currentRaw = window.localStorage.getItem(storageKey);
      const legacyRaw = currentRaw ? null : window.localStorage.getItem(legacyStorageKey);
      next =
        parseStoredProgress(currentRaw ?? legacyRaw, dateKey, words.length, meaningWords.length) ??
        createProgress(dateKey);
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      if (legacyRaw) window.localStorage.removeItem(legacyStorageKey);
    } catch {
      next = createProgress(dateKey);
    }
    setProgress(next);
    setHydrated(true);
  }, [dateKey, legacyStorageKey, meaningWords.length, storageKey, words.length]);

  useEffect(() => {
    const syncFromOtherTab = (event: StorageEvent) => {
      if (event.key !== storageKey || !event.newValue) return;
      const synced = parseStoredProgress(event.newValue, dateKey, words.length, meaningWords.length);
      if (synced) setProgress(synced);
    };
    window.addEventListener("storage", syncFromOtherTab);
    return () => window.removeEventListener("storage", syncFromOtherTab);
  }, [dateKey, meaningWords.length, storageKey, words.length]);

  function savePendingAttempt(mode: TrainingMode, attempt: VocabularyAttempt) {
    setProgress((current) => {
      if (current[mode].pendingAttempt) return current;
      const next = { ...current, [mode]: { ...current[mode], pendingAttempt: attempt } };
      persist(next);
      return next;
    });
  }

  function advancePendingAttempt(mode: TrainingMode, total: number) {
    setProgress((current) => {
      const pending = current[mode].pendingAttempt;
      if (!pending) return current;
      const nextIndex = Math.min(total, current[mode].index + 1);
      const next = {
        ...current,
        [mode]: {
          index: nextIndex,
          attempts: [...current[mode].attempts, pending].slice(0, total),
          completed: nextIndex >= total,
        },
      };
      persist(next);
      return next;
    });
  }

  function restartMode(mode: TrainingMode) {
    setProgress((current) => {
      const next = { ...current, [mode]: emptyMode() };
      persist(next);
      return next;
    });
  }

  return {
    dateKey,
    hydrated,
    words,
    meaningWords,
    progress,
    savePendingAttempt,
    advancePendingAttempt,
    restartMode,
  };
}
