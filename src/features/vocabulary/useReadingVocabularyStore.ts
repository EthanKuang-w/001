"use client";

import { useCallback, useEffect, useState } from "react";
import { READING_PROGRESS_KEY, READING_RESPONSES_KEY, READING_STORAGE_EVENT, readProgress, readResponses } from "./storage";

export function useReadingVocabularyStore() {
  const [progress, setProgress] = useState(readProgress);
  const [responses, setResponses] = useState(readResponses);
  const refresh = useCallback(() => { setProgress(readProgress()); setResponses(readResponses()); }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === READING_PROGRESS_KEY || event.key === READING_RESPONSES_KEY) refresh();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(READING_STORAGE_EVENT, refresh);
    refresh();
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(READING_STORAGE_EVENT, refresh);
    };
  }, [refresh]);

  return { progress, responses, refresh };
}
