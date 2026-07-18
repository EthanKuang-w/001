"use client";

import { useRef, useState } from "react";
import { SessionTopBar } from "@/components/SessionTopBar";
import { getMeaningChoices } from "../daily-vocabulary";
import type { VocabularyAttempt, VocabularyEntry } from "../types";

type Props = {
  word: VocabularyEntry;
  words: VocabularyEntry[];
  index: number;
  total: number;
  pendingAttempt?: VocabularyAttempt;
  onSubmit: (given: string, correct: boolean) => void;
  onContinue: () => void;
};

export function MeaningExercise({ word, words, index, total, pendingAttempt, onSubmit, onContinue }: Props) {
  const continuingRef = useRef(false);
  const [selected, setSelected] = useState<string | null>(pendingAttempt?.given ?? null);
  const [submitted, setSubmitted] = useState(Boolean(pendingAttempt));
  const choices = getMeaningChoices(word, words);
  const correct = pendingAttempt?.correct ?? selected === word.gloss;
  const progressPct = Math.round(((index + (submitted ? 1 : 0)) / total) * 100);

  function submit() {
    if (!selected || submitted) return;
    const isCorrect = selected === word.gloss;
    setSubmitted(true);
    onSubmit(selected, isCorrect);
  }

  function continueOnce() {
    if (!submitted || continuingRef.current) return;
    continuingRef.current = true;
    onContinue();
  }

  return (
    <div className="max-w-[580px] mx-auto">
      <SessionTopBar progressPct={progressPct} />
      <div className="text-center text-xs font-black tracking-[0.16em] text-muted1">MEANING CHALLENGE · {index + 1}/{total}</div>
      <div className="mt-6 rounded-[26px] bg-white p-7 shadow-card">
        <div className="text-center">
          <div className="text-xs font-black uppercase tracking-wider text-purple">Hard word</div>
          <h1 className="mt-2 text-[34px] font-black text-ink">{word.word}</h1>
          {word.topics.length > 0 && <p className="mt-1 text-sm font-bold text-muted1">Context: {word.topics[0]}</p>}
          <p className="mt-5 text-sm font-extrabold text-muted2">Choose the closest meaning</p>
        </div>

        <div className="mt-5 grid gap-3">
          {choices.map((choice, choiceIndex) => {
            const isSelected = selected === choice;
            const showCorrect = submitted && choice === word.gloss;
            const showWrong = submitted && isSelected && choice !== word.gloss;
            return (
              <button
                key={choice}
                onClick={() => !submitted && setSelected(choice)}
                disabled={submitted}
                className="flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left font-extrabold transition-colors"
                style={{ borderColor: showCorrect ? "#58cc02" : showWrong ? "#ef4444" : isSelected ? "#1cb0f6" : "#e3e7f0", background: showCorrect ? "#eafbe8" : showWrong ? "#ffeef0" : isSelected ? "#e8f6ff" : "white" }}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-page text-xs font-black text-muted2">{String.fromCharCode(65 + choiceIndex)}</span>
                <span>{choice}</span>
              </button>
            );
          })}
        </div>

        {submitted && <div className={`mt-5 text-center text-xl font-black ${correct ? "text-green3" : "text-red"}`}>{correct ? "Correct!" : `Answer: ${word.gloss}`}</div>}
      </div>

      <button
        onClick={submitted ? continueOnce : submit}
        disabled={!selected}
        className="mt-5 w-full rounded-2xl bg-ink py-4 text-base font-black text-white shadow-elevated disabled:cursor-not-allowed disabled:opacity-35"
      >
        {submitted ? "CONTINUE" : "CHECK ANSWER"}
      </button>
    </div>
  );
}
