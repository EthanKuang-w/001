"use client";

import { useCallback, useEffect, useState } from "react";
import { READING_STORAGE_EVENT, emptyProgress, readProgress, readResponses } from "./storage";
import type { ReadingResponse } from "./types";

export function useReadingVocabularyStore() {
  const [progress, setProgress] = useState(emptyProgress);
  const [responses, setResponses] = useState<ReadingResponse[]>([]);
  const refresh = useCallback(() => {
    readProgress().then(setProgress);
    readResponses().then(setResponses);
  }, []);

  useEffect(() => {
    window.addEventListener(READING_STORAGE_EVENT, refresh);
    refresh();
    return () => window.removeEventListener(READING_STORAGE_EVENT, refresh);
  }, [refresh]);

  return { progress, responses, refresh };
}
