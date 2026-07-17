"use client";

import { useState } from "react";
import { ResultsPanel } from "@/components/ResultsPanel";
import { READING_Q } from "@/data/content";
import { XP_PER_CORRECT_READING } from "@/lib/scoring";
import { useAppStore } from "@/store/app-store";
import type { WrongItem } from "@/types";
import { ReadingExercise } from "./components/ReadingExercise";
import { ReadingPicker } from "./components/ReadingPicker";
import type { ReadingAnswers, ReadingStage, SelectedReadingTest } from "./types";

export function ReadingPractice() {
  const markTestCompleted = useAppStore((s) => s.markTestCompleted);
  const addXP = useAppStore((s) => s.addXP);
  const markDoneToday = useAppStore((s) => s.markDoneToday);
  const [stage, setStage] = useState<ReadingStage>("picker");
  const [selectedBook, setSelectedBook] = useState(21);
  const [selectedTest, setSelectedTest] = useState<SelectedReadingTest>(null);
  const [sessionLabel, setSessionLabel] = useState("Reading Passage 3");
  const [currentTestKey, setCurrentTestKey] = useState<string | null>(null);
  const [answers, setAnswers] = useState<ReadingAnswers>({});
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState<{ xp: number; correct: number; wrongItems: WrongItem[] }>({ xp: 0, correct: 0, wrongItems: [] });

  function startSession(label: string, testKey?: string) {
    setSessionLabel(label);
    setCurrentTestKey(testKey ?? null);
    setAnswers({});
    setSubmitted(false);
    setStage("exercise");
  }

  function submitReading() {
    setSubmitted(true);
  }

  function finishReading() {
    let correct = 0;
    const wrongItems: WrongItem[] = [];
    for (const q of READING_Q) {
      const given = answers[q.num] || "";
      if (given === q.answer) correct += 1;
      else wrongItems.push({ given: given || "blank", correct: q.answer, skill: "reading", num: q.num, label: `Q${q.num}`, text: q.text });
    }
    const xp = correct * XP_PER_CORRECT_READING;
    setResults({ xp, correct, wrongItems });
    addXP(xp);
    markDoneToday("reading");
    if (currentTestKey) markTestCompleted("reading", currentTestKey);
    setStage("results");
  }

  if (stage === "results") {
    return <ResultsPanel headline="Reading Done!" xp={results.xp} correct={results.correct} wrongItems={results.wrongItems} onRetry={() => startSession(sessionLabel, currentTestKey ?? undefined)} />;
  }

  if (stage === "exercise") {
    return (
      <ReadingExercise
        sessionLabel={sessionLabel}
        answers={answers}
        setAnswers={setAnswers}
        submitted={submitted}
        onSubmit={submitReading}
        onFinish={finishReading}
      />
    );
  }

  return (
    <ReadingPicker
      selectedBook={selectedBook}
      onSelectBook={(book) => { setSelectedBook(book); setSelectedTest(null); }}
      selectedTest={selectedTest}
      onToggleTest={(book, num) => setSelectedTest((sel) => (sel && sel.book === book && sel.num === num ? null : { book, num }))}
      onStartSession={startSession}
    />
  );
}
