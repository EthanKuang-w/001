"use client";

import { useEffect, useMemo, useState } from "react";
import { getDailyVocabulary, getLocalDateKey, getMeaningVocabulary } from "./daily-vocabulary";
import type { DailyVocabularyProgress, TrainingMode, VocabularyAttempt } from "./types";

const STORAGE_PREFIX = "ielts-daily-vocabulary-v1";

function emptyMode() {
  return { index: 0, attempts: [], completed: false };
}

function createProgress(date: string): DailyVocabularyProgress {
  return { date, dictation: emptyMode(), meaning: emptyMode() };
}

export function useDailyVocabulary() {
  const dateKey = useMemo(() => getLocalDateKey(), []);
  const words = useMemo(() => getDailyVocabulary(dateKey), [dateKey]);
  const meaningWords = useMemo(() => getMeaningVocabulary(words), [words]);
  const storageKey = `${STORAGE_PREFIX}:${dateKey}`;
  const [hydrated, setHydrated] = useState(false);
  const [progress, setProgress] = useState<DailyVocabularyProgress>(() => createProgress(dateKey));

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) setProgress(JSON.parse(saved) as DailyVocabularyProgress);
    } catch {
      window.localStorage.removeItem(storageKey);
    } finally {
      setHydrated(true);
    }
  }, [storageKey]);

  function recordAttempt(mode: TrainingMode, attempt: VocabularyAttempt, total: number) {
    setProgress((current) => {
      const nextIndex = current[mode].index + 1;
      const next = {
        ...current,
        [mode]: {
          index: nextIndex,
          attempts: [...current[mode].attempts, attempt],
          completed: nextIndex >= total,
        },
      };
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });
  }

  function restartMode(mode: TrainingMode) {
    setProgress((current) => {
      const next = { ...current, [mode]: emptyMode() };
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });
  }

  return { dateKey, hydrated, words, meaningWords, progress, recordAttempt, restartMode };
}
