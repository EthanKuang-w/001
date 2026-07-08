"use client";

import { useState } from "react";
import { SessionTopBar } from "@/components/SessionTopBar";
import { ResultsPanel } from "@/components/ResultsPanel";
import { TYPING_WORDS } from "@/data/content";
import { useAppStore } from "@/store/app-store";
import { XP_PER_CORRECT_TYPING } from "@/lib/scoring";
import type { WrongItem } from "@/types";

export default function TypingPage() {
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

  const progressPct = Math.round((index / TYPING_WORDS.length) * 100);
  const borderColor = !submitted ? "#e3e7f0" : correct ? "#58cc02" : "#ef4444";
  const bgColor = !submitted ? "#fff" : correct ? "#eafbe8" : "#ffeef0";
  const feedbackColor = correct ? "#16a34a" : "#ef4444";

  return (
    <div className="max-w-[480px] mx-auto">
      <SessionTopBar progressPct={progressPct} />

      <div className="text-center mt-8 mb-2.5 text-[12.5px] font-extrabold text-muted1 tracking-wide">
        TYPE THE ENGLISH WORD FOR:
      </div>
      <div className="text-center text-[34px] font-black text-ink mb-9">{word.chinese}</div>

      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Type here..."
        disabled={submitted}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !submitted) submit();
        }}
        className="w-full text-2xl font-extrabold text-ink py-5 px-5.5 rounded-2xl border-[3px] outline-none text-center transition-colors"
        style={{ borderColor, background: bgColor }}
      />

      {submitted && (
        <>
          <div className="text-center mt-4 text-[22px] font-black" style={{ color: feedbackColor }}>
            {correct ? "Nice! ✓" : "Oops! ✕"}
          </div>
          {!correct && (
            <div className="text-center mt-1.5 text-[14.5px] text-muted2 font-bold">
              Correct answer: <span className="text-green3 font-black">{word.answer}</span>
            </div>
          )}
        </>
      )}

      <div className="mt-8">
        {submitted && (
          <button
            onClick={next}
            className="w-full text-white text-center py-[17px] rounded-2xl font-black text-base shadow-elevated"
            style={{ background: feedbackColor }}
          >
            CONTINUE
          </button>
        )}
      </div>
      <div className="mt-3">
        {!submitted && (
          <button
            onClick={submit}
            className="w-full bg-ink text-white text-center py-[17px] rounded-2xl font-black text-base shadow-elevated hover:bg-[#1c2b4a]"
          >
            SUBMIT
          </button>
        )}
      </div>
    </div>
  );
}
