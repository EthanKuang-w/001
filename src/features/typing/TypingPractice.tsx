"use client";

import { useState } from "react";
import { ResultsPanel } from "@/components/ResultsPanel";
import { TYPING_WORDS } from "@/data/content";
import { useAppStore } from "@/store/app-store";
import { XP_PER_CORRECT_TYPING } from "@/lib/scoring";
import type { WrongItem } from "@/types";
import { TypingExercise } from "./components/TypingExercise";

export function TypingPractice() {
  const addXP = useAppStore((s) => s.addXP);
  const markDoneToday = useAppStore((s) => s.markDoneToday);

  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongList, setWrongList] = useState<WrongItem[]>([]);
  const [stage, setStage] = useState<"session" | "results">("session");
  const [results, setResults] = useState<{ xp: number; correct: number; wrongItems: WrongItem[] }>({
    xp: 0,
    correct: 0,
    wrongItems: [],
  });

  function startSession() {
    setIndex(0);
    setInput("");
    setSubmitted(false);
    setCorrect(false);
    setCorrectCount(0);
    setWrongList([]);
    setStage("session");
  }

  const word = TYPING_WORDS[index];

  function submit() {
    const isCorrect = input.trim().toLowerCase() === word.answer.toLowerCase();
    setSubmitted(true);
    setCorrect(isCorrect);
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
    } else {
      setWrongList((list) => [...list, { given: input || "(blank)", correct: word.answer }]);
    }
  }

  function next() {
    const isLast = index + 1 >= TYPING_WORDS.length;
    if (isLast) {
      const xp = correctCount * XP_PER_CORRECT_TYPING;
      addXP(xp);
      markDoneToday("typing");
      setResults({ xp, correct: correctCount, wrongItems: wrongList });
      setStage("results");
    } else {
      setIndex(index + 1);
      setInput("");
      setSubmitted(false);
      setCorrect(false);
    }
  }

  if (stage === "results") {
    return (
      <ResultsPanel
        headline="Typing Done!"
        xp={results.xp}
        correct={results.correct}
        wrongItems={results.wrongItems}
        onRetry={startSession}
      />
    );
  }

  return (
    <TypingExercise word={word} index={index} total={TYPING_WORDS.length} input={input} submitted={submitted} correct={correct} onInputChange={setInput} onSubmit={submit} onNext={next} />
  );
}
