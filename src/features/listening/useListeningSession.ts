"use client";

import { useEffect, useRef, useState } from "react";
import { LISTENING_ANSWERS } from "@/data/content";
import { XP_PER_CORRECT_LISTENING } from "@/lib/scoring";
import { useAppStore } from "@/store/app-store";
import type {
  ListeningAnswers,
  ListeningResults,
  ListeningStage,
  SelectedListeningTest,
} from "./types";

export const LISTENING_AUDIO_DURATION = 38;
export const LISTENING_BLANK_NUMS = [1, 2, 3, 4, 5] as const;

const EMPTY_ANSWERS: ListeningAnswers = { 1: "", 2: "", 3: "", 4: "", 5: "" };
const EMPTY_RESULTS: ListeningResults = { xp: 0, correct: 0, wrongItems: [] };

export function useListeningSession() {
  const markTestCompleted = useAppStore((state) => state.markTestCompleted);
  const addXP = useAppStore((state) => state.addXP);
  const markDoneToday = useAppStore((state) => state.markDoneToday);

  const [stage, setStage] = useState<ListeningStage>("picker");
  const [selectedBook, setSelectedBook] = useState(21);
  const [selectedTest, setSelectedTest] = useState<SelectedListeningTest>(null);
  const [label, setLabel] = useState("PART 4");
  const [currentTestKey, setCurrentTestKey] = useState<string | null>(null);
  const [answers, setAnswers] = useState<ListeningAnswers>(EMPTY_ANSWERS);
  const [submitted, setSubmitted] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioElapsed, setAudioElapsed] = useState(0);
  const [results, setResults] = useState<ListeningResults>(EMPTY_RESULTS);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function stopAudio() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setAudioPlaying(false);
  }

  useEffect(() => stopAudio, []);

  function toggleAudio() {
    if (audioPlaying) {
      stopAudio();
      return;
    }

    setAudioPlaying(true);
    timerRef.current = setInterval(() => {
      setAudioElapsed((previous) => {
        const next = previous + 1;
        if (next >= LISTENING_AUDIO_DURATION) {
          stopAudio();
          return LISTENING_AUDIO_DURATION;
        }
        return next;
      });
    }, 1000);
  }

  function selectBook(book: number) {
    setSelectedBook(book);
    setSelectedTest(null);
  }

  function toggleTest(book: number, num: number) {
    setSelectedTest((selected) =>
      selected?.book === book && selected.num === num ? null : { book, num }
    );
  }

  function startSession(book: number | null, num: number | null, categoryLabel?: string) {
    stopAudio();
    setLabel(categoryLabel ?? (book && num ? `Cambridge ${book} · Test ${num}` : "PART 4"));
    setCurrentTestKey(book && num ? `${book}-${num}` : null);
    setAnswers({ ...EMPTY_ANSWERS });
    setSubmitted(false);
    setAudioElapsed(0);
    setStage("exercise");
  }

  function submit() {
    stopAudio();
    setSubmitted(true);
  }

  function finish() {
    const wrongItems: ListeningResults["wrongItems"] = [];
    let correctCount = 0;

    LISTENING_BLANK_NUMS.forEach((num) => {
      const given = (answers[num] || "").trim().toLowerCase();
      if (given === LISTENING_ANSWERS[num]) {
        correctCount += 1;
        return;
      }

      wrongItems.push({
        given: answers[num] || "(blank)",
        correct: LISTENING_ANSWERS[num],
        skill: "listening",
        num,
        label: `听力 (${num})`,
        text: `第 ${num} 空`,
      });
    });

    const xp = correctCount * XP_PER_CORRECT_LISTENING;
    if (currentTestKey) markTestCompleted("listening", currentTestKey);
    addXP(xp);
    markDoneToday("listening");
    setResults({ xp, correct: correctCount, wrongItems });
    setStage("results");
  }

  return {
    stage,
    selectedBook,
    selectedTest,
    label,
    answers,
    setAnswers,
    submitted,
    audioPlaying,
    audioElapsed,
    results,
    selectBook,
    toggleTest,
    startSession,
    toggleAudio,
    submit,
    finish,
  };
}
