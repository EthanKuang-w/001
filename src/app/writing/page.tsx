"use client";

import { useState } from "react";
import { CloseHeader } from "@/components/CloseHeader";
import { TestPickerScreen } from "@/components/TestPickerScreen";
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

type Stage = "picker" | "session" | "results";
type SelectedTest = { book: number; num: number } | null;

export default function WritingPage() {
  const isTestCompleted = useAppStore((s) => s.isTestCompleted);
  const markTestCompleted = useAppStore((s) => s.markTestCompleted);
  const addXP = useAppStore((s) => s.addXP);
  const markDoneToday = useAppStore((s) => s.markDoneToday);

  const [stage, setStage] = useState<Stage>("picker");
  const [selectedBook, setSelectedBook] = useState(21);
  const [selectedTest, setSelectedTest] = useState<SelectedTest>(null);

  const [sessionLabel, setSessionLabel] = useState("Writing · Task 2");
  const [taskNum, setTaskNum] = useState<1 | 2>(2);
  const [currentTestKey, setCurrentTestKey] = useState<string | null>(null);
  const [text, setText] = useState("");

  const [results, setResults] = useState<{ xp: number; wordCount: number }>({ xp: 0, wordCount: 0 });

  const prompt = taskNum === 1 ? WRITING_PROMPT_TASK1 : WRITING_PROMPT_TASK2;
  const targetWords = taskNum === 1 ? WRITING_TARGET_WORDS_TASK1 : WRITING_TARGET_WORDS_TASK2;
  const wordCount = countWords(text);

  function startSession(label: string, task: 1 | 2, testKey: string | null) {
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
      <div className="max-w-[720px] mx-auto">
        <CloseHeader title={sessionLabel} />

        <div className="bg-white rounded-2xl py-5 px-5.5 shadow-card mb-4.5 text-[14.5px] text-text2 font-bold leading-relaxed">
          {prompt}
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Start writing your essay here..."
          className="w-full min-h-[320px] text-[15px] text-ink py-5 px-5 rounded-2xl border-2 border-border1 outline-none font-semibold leading-relaxed resize-y"
        />

        <div className="flex justify-between items-center mt-3">
          <div className="text-[13px] font-extrabold" style={{ color: wordCount >= targetWords ? "#16a34a" : "#8b93a7" }}>
            {wordCount} / {targetWords} words
          </div>
          <button
            onClick={submit}
            className="bg-ink text-white text-center py-3.5 px-7 rounded-2xl font-black text-[15px] shadow-elevated hover:bg-[#1c2b4a]"
          >
            SUBMIT ESSAY
          </button>
        </div>
      </div>
    );
  }

  return (
    <TestPickerScreen
      title="剑雅真题库 · 写作"
      selectedBook={selectedBook}
      onSelectBook={(book) => {
        setSelectedBook(book);
        setSelectedTest(null);
      }}
      selectedTest={selectedTest}
      onToggleTest={(book, num) => {
        setSelectedTest((sel) => (sel && sel.book === book && sel.num === num ? null : { book, num }));
      }}
      isCompleted={(book, num) => [1, 2].every((t) => isTestCompleted("writing", `${book}-${num}-${t}`))}
      notCompletedLabel="Task 1 + 2"
      accentColor="#8b5cf6"
      renderExpansion={(book, num) => (
        <>
          <button
            onClick={() => startSession(`Cambridge ${book} · Test ${num} · Task 1`, 1, `${book}-${num}-1`)}
            className="bg-purple text-white text-center py-2 rounded-lg text-xs font-extrabold"
          >
            Task 1
          </button>
          <button
            onClick={() => startSession(`Cambridge ${book} · Test ${num} · Task 2`, 2, `${book}-${num}-2`)}
            className="bg-white text-purple border-[1.5px] border-purple text-center py-2 rounded-lg text-xs font-extrabold"
          >
            Task 2
          </button>
        </>
      )}
      categories={WRITING_CATEGORIES}
      onSelectCategory={(cat) => startSession(cat.title, cat.taskNum, null)}
    />
  );
}
