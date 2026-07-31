"use client";

import { useEffect, useRef, useState } from "react";
import { SessionTopBar } from "@/components/SessionTopBar";
import { isSpellingCorrect } from "../daily-vocabulary";
import type { VocabularyAttempt, VocabularyEntry } from "../types";
import { useSystemSpeech } from "../useSystemSpeech";

// 自然语速优先：孤立单词读得太慢反而含糊，慢速档留给核对拼写。
const NORMAL_RATE = 1;
const SLOW_RATE = 0.75;
// 把单词放进中性载体句，让合成音有自然的句子韵律。
function sentenceFor(word: string) {
  return `The word is ${word}.`;
}

type Props = {
  word: VocabularyEntry;
  index: number;
  total: number;
  pendingAttempt?: VocabularyAttempt;
  onSubmit: (given: string, correct: boolean) => void;
  onContinue: () => void;
};

export function DictationExercise({ word, index, total, pendingAttempt, onSubmit, onContinue }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const continuingRef = useRef(false);
  const [input, setInput] = useState(pendingAttempt?.given ?? "");
  const [submitted, setSubmitted] = useState(Boolean(pendingAttempt));
  const { supported, isSpeaking, error: speechError, speak, stop } = useSystemSpeech();
  const correct = pendingAttempt?.correct ?? (submitted && isSpellingCorrect(input, word.word));
  const progressPct = Math.round(((index + (submitted ? 1 : 0)) / total) * 100);

  useEffect(() => {
    inputRef.current?.focus();
    if (pendingAttempt) return;
    const timer = window.setTimeout(() => speak(word.word, NORMAL_RATE), 350);
    return () => window.clearTimeout(timer);
  }, [pendingAttempt, speak, word.word]);

  useEffect(() => stop, [stop]);

  function submit() {
    if (!input.trim() || submitted) return;
    const isCorrect = isSpellingCorrect(input, word.word);
    setSubmitted(true);
    onSubmit(input, isCorrect);
  }

  function continueOnce() {
    if (!submitted || continuingRef.current) return;
    continuingRef.current = true;
    onContinue();
  }

  return (
    <div className="max-w-[520px] mx-auto">
      <SessionTopBar progressPct={progressPct} />
      <div className="text-center text-xs font-black tracking-[0.16em] text-muted1">DICTATION · {index + 1}/{total}</div>
      <div className="mt-6 rounded-[26px] bg-white p-7 shadow-card text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#e8f6ff] text-4xl">🔊</div>
        <h1 className="mt-5 text-2xl font-black text-ink">Listen and spell the word</h1>
        <p className="mt-2 text-sm font-bold text-muted1">The word is hidden. Replay it as often as you need.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <button onClick={() => speak(word.word, NORMAL_RATE)} disabled={!supported} className="rounded-xl bg-blue px-4 py-2.5 text-sm font-black text-white disabled:opacity-40">{isSpeaking ? "■ Replay ×2" : "▶ Play ×2"}</button>
          <button onClick={() => speak(word.word, SLOW_RATE)} disabled={!supported} className="rounded-xl border-2 border-border1 px-4 py-2.5 text-sm font-black text-ink disabled:opacity-40">🐢 Slow ×2</button>
          <button onClick={() => speak(sentenceFor(word.word), NORMAL_RATE, 1)} disabled={!supported} className="rounded-xl border-2 border-border1 px-4 py-2.5 text-sm font-black text-ink disabled:opacity-40">💬 In a sentence</button>
        </div>
        {speechError && <p className="mt-3 text-sm font-bold text-red">{speechError}</p>}

        <input
          ref={inputRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.repeat) return;
            submitted ? continueOnce() : submit();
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
        onClick={submitted ? continueOnce : submit}
        disabled={!submitted && !input.trim()}
        className="mt-5 w-full rounded-2xl bg-ink py-4 text-base font-black text-white shadow-elevated disabled:cursor-not-allowed disabled:opacity-35"
      >
        {submitted ? "CONTINUE" : "CHECK SPELLING"}
      </button>
    </div>
  );
}
