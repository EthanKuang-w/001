"use client";

import { useEffect, useRef, useState } from "react";
import { SessionTopBar } from "@/components/SessionTopBar";
import { isSpellingCorrect } from "../daily-vocabulary";
import type { VocabularyEntry } from "../types";

type Props = {
  word: VocabularyEntry;
  index: number;
  total: number;
  onComplete: (given: string, correct: boolean) => void;
};

function speak(word: string, rate: number) {
  if (!("speechSynthesis" in window)) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(word);
  const voices = window.speechSynthesis.getVoices();
  utterance.voice =
    voices.find((voice) => voice.lang.toLowerCase() === "en-gb") ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith("en")) ??
    null;
  utterance.lang = utterance.voice?.lang ?? "en-GB";
  utterance.rate = rate;
  window.speechSynthesis.speak(utterance);
  return true;
}

export function DictationExercise({ word, index, total, onComplete }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [speechAvailable, setSpeechAvailable] = useState(true);
  const correct = submitted && isSpellingCorrect(input, word.word);
  const progressPct = Math.round(((index + (submitted ? 1 : 0)) / total) * 100);

  useEffect(() => {
    inputRef.current?.focus();
    const timer = window.setTimeout(() => setSpeechAvailable(speak(word.word, 0.82)), 350);
    return () => {
      window.clearTimeout(timer);
      window.speechSynthesis?.cancel();
    };
  }, [word.word]);

  function submit() {
    if (!input.trim() || submitted) return;
    setSubmitted(true);
  }

  return (
    <div className="max-w-[520px] mx-auto">
      <SessionTopBar progressPct={progressPct} />
      <div className="text-center text-xs font-black tracking-[0.16em] text-muted1">DICTATION · {index + 1}/{total}</div>
      <div className="mt-6 rounded-[26px] bg-white p-7 shadow-card text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#e8f6ff] text-4xl">🔊</div>
        <h1 className="mt-5 text-2xl font-black text-ink">Listen and spell the word</h1>
        <p className="mt-2 text-sm font-bold text-muted1">The word is hidden. Replay it as often as you need.</p>
        <div className="mt-5 flex justify-center gap-2.5">
          <button onClick={() => setSpeechAvailable(speak(word.word, 0.82))} className="rounded-xl bg-blue px-4 py-2.5 text-sm font-black text-white">▶ Play</button>
          <button onClick={() => setSpeechAvailable(speak(word.word, 0.62))} className="rounded-xl border-2 border-border1 px-4 py-2.5 text-sm font-black text-ink">🐢 Slow</button>
        </div>
        {!speechAvailable && <p className="mt-3 text-sm font-bold text-red">No English system voice is available in this browser.</p>}

        <input
          ref={inputRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") submitted ? onComplete(input, correct) : submit();
          }}
          disabled={submitted}
          autoComplete="off"
          spellCheck={false}
          aria-label="Type the word you heard"
          placeholder="Type what you hear"
          className="mt-7 w-full rounded-2xl border-[3px] px-5 py-4 text-center text-2xl font-black text-ink outline-none"
          style={{ borderColor: !submitted ? "#e3e7f0" : correct ? "#58cc02" : "#ef4444", background: !submitted ? "white" : correct ? "#eafbe8" : "#ffeef0" }}
        />

        {submitted && (
          <div className="mt-4">
            <div className={`text-xl font-black ${correct ? "text-green3" : "text-red"}`}>{correct ? "Correct!" : "Not quite"}</div>
            {!correct && <div className="mt-1 text-sm font-bold text-muted2">Correct spelling: <span className="font-black text-ink">{word.word}</span></div>}
          </div>
        )}
      </div>

      <button
        onClick={() => (submitted ? onComplete(input, correct) : submit())}
        disabled={!submitted && !input.trim()}
        className="mt-5 w-full rounded-2xl bg-ink py-4 text-base font-black text-white shadow-elevated disabled:cursor-not-allowed disabled:opacity-35"
      >
        {submitted ? "CONTINUE" : "CHECK SPELLING"}
      </button>
    </div>
  );
}
