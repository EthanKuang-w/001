"use client";

import { SessionTopBar } from "@/components/SessionTopBar";
import type { TypingWord } from "@/types";

type TypingExerciseProps = {
  word: TypingWord;
  index: number;
  total: number;
  input: string;
  submitted: boolean;
  correct: boolean;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  onNext: () => void;
};

export function TypingExercise({ word, index, total, input, submitted, correct, onInputChange, onSubmit, onNext }: TypingExerciseProps) {
  const progressPct = Math.round((index / total) * 100);
  const borderColor = !submitted ? "#e3e7f0" : correct ? "#58cc02" : "#ef4444";
  const background = !submitted ? "#fff" : correct ? "#eafbe8" : "#ffeef0";
  const feedbackColor = correct ? "#16a34a" : "#ef4444";

  return (
    <div className="max-w-[480px] mx-auto">
      <SessionTopBar progressPct={progressPct} />
      <div className="text-center mt-8 mb-2.5 text-[12.5px] font-extrabold text-muted1 tracking-wide">TYPE THE ENGLISH WORD FOR:</div>
      <div className="text-center text-[34px] font-black text-ink mb-9">{word.chinese}</div>
      <input value={input} onChange={(event) => onInputChange(event.target.value)} placeholder="Type here..." disabled={submitted} onKeyDown={(event) => { if (event.key === "Enter" && !submitted) onSubmit(); }} className="w-full text-2xl font-extrabold text-ink py-5 px-5.5 rounded-2xl border-[3px] outline-none text-center transition-colors" style={{ borderColor, background }} />
      {submitted && (
        <>
          <div className="text-center mt-4 text-[22px] font-black" style={{ color: feedbackColor }}>{correct ? "Nice! ✓" : "Oops! ✕"}</div>
          {!correct && <div className="text-center mt-1.5 text-[14.5px] text-muted2 font-bold">Correct answer: <span className="text-green3 font-black">{word.answer}</span></div>}
        </>
      )}
      <div className="mt-8">{submitted && <button onClick={onNext} className="w-full text-white text-center py-[17px] rounded-2xl font-black text-base shadow-elevated" style={{ background: feedbackColor }}>CONTINUE</button>}</div>
      <div className="mt-3">{!submitted && <button onClick={onSubmit} className="w-full bg-ink text-white text-center py-[17px] rounded-2xl font-black text-base shadow-elevated hover:bg-[#1c2b4a]">SUBMIT</button>}</div>
    </div>
  );
}
