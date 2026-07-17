"use client";

import { useState } from "react";
import { ResultsPanel } from "@/components/ResultsPanel";
import {
  WRITING_CATEGORIES,
  WRITING_PROMPT_TASK1,
  WRITING_PROMPT_TASK2,
  WRITING_TARGET_WORDS_TASK1,
  WRITING_TARGET_WORDS_TASK2,
} from "@/data/content";
import { useAppStore } from "@/store/app-store";
import { countWords, writingXp } from "@/lib/scoring";
import { WritingEditor } from "./components/WritingEditor";
import { WritingPicker } from "./components/WritingPicker";
import type { SelectedWritingTest, WritingStage, WritingTaskNumber } from "./types";

export function WritingPractice() {
  const markTestCompleted = useAppStore((s) => s.markTestCompleted);
  const addXP = useAppStore((s) => s.addXP);
  const markDoneToday = useAppStore((s) => s.markDoneToday);

  const [stage, setStage] = useState<WritingStage>("picker");
  const [selectedBook, setSelectedBook] = useState(21);
  const [selectedTest, setSelectedTest] = useState<SelectedWritingTest>(null);

  const [sessionLabel, setSessionLabel] = useState("Writing · Task 2");
  const [taskNum, setTaskNum] = useState<WritingTaskNumber>(2);
  const [currentTestKey, setCurrentTestKey] = useState<string | null>(null);
  const [text, setText] = useState("");

  const [results, setResults] = useState<{ xp: number; wordCount: number }>({ xp: 0, wordCount: 0 });

  const prompt = taskNum === 1 ? WRITING_PROMPT_TASK1 : WRITING_PROMPT_TASK2;
  const targetWords = taskNum === 1 ? WRITING_TARGET_WORDS_TASK1 : WRITING_TARGET_WORDS_TASK2;
  const wordCount = countWords(text);

  function startSession(label: string, task: WritingTaskNumber, testKey: string | null) {
    setSessionLabel(label);
    setTaskNum(task);
    setCurrentTestKey(testKey);
    setText("");
    setStage("session");
  }

  function submit() {
    const target = taskNum === 1 ? WRITING_TARGET_WORDS_TASK1 : WRITING_TARGET_WORDS_TASK2;
    const xp = writingXp(wordCount, target);
    if (currentTestKey) markTestCompleted("writing", currentTestKey);
    addXP(xp);
    markDoneToday("writing");
    setResults({ xp, wordCount });
    setStage("results");
  }

  if (stage === "results") {
    return (
      <ResultsPanel
        headline="Writing Submitted!"
        xp={results.xp}
        correct={results.wordCount}
        wrongItems={[]}
        isWriting
        onRetry={() => startSession(sessionLabel, taskNum, currentTestKey)}
      />
    );
  }

  if (stage === "session") {
    return (
      <WritingEditor
        sessionLabel={sessionLabel}
        prompt={prompt}
        text={text}
        wordCount={wordCount}
        targetWords={targetWords}
        onTextChange={setText}
        onSubmit={submit}
      />
    );
  }

  return (
    <WritingPicker
      selectedBook={selectedBook}
      onSelectBook={(book) => {
        setSelectedBook(book);
        setSelectedTest(null);
      }}
      selectedTest={selectedTest}
      onToggleTest={(book, num) => {
        setSelectedTest((sel) => (sel && sel.book === book && sel.num === num ? null : { book, num }));
      }}
      onStartSession={startSession}
    />
  );
}
