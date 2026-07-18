"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/store/app-store";
import { DictationExercise } from "./components/DictationExercise";
import { MeaningExercise } from "./components/MeaningExercise";
import { TypingResults } from "./components/TypingResults";
import { getVocabularySize } from "./daily-vocabulary";
import type { TrainingMode } from "./types";
import { useDailyVocabulary } from "./useDailyVocabulary";

export function TypingPractice() {
  const [mode, setMode] = useState<TrainingMode | null>(null);
  const markDoneToday = useAppStore((state) => state.markDoneToday);
  const {
    dateKey,
    hydrated,
    words,
    meaningWords,
    progress,
    savePendingAttempt,
    advancePendingAttempt,
    restartMode,
  } = useDailyVocabulary();

  useEffect(() => {
    if (progress.dictation.completed && progress.meaning.completed) markDoneToday("typing");
  }, [markDoneToday, progress.dictation.completed, progress.meaning.completed]);

  if (!hydrated) {
    return <div className="py-12 text-center text-sm font-extrabold text-muted1">Loading today&apos;s vocabulary...</div>;
  }

  if (!mode) {
    const dictationCorrect = progress.dictation.attempts.filter((attempt) => attempt.correct).length;
    const meaningCorrect = progress.meaning.attempts.filter((attempt) => attempt.correct).length;
    return (
      <div className="mx-auto max-w-[820px]">
        <div className="rounded-[26px] bg-ink p-6 text-white shadow-elevated sm:p-8">
          <div className="text-xs font-black uppercase tracking-[0.18em] text-white/50">Daily vocabulary · {dateKey}</div>
          <h1 className="mt-2 text-3xl font-black">Your 40 words for today</h1>
          <p className="mt-2 max-w-xl text-sm font-bold leading-relaxed text-white/65">
            Listen and spell all 40 words, then practise the 20 harder words by meaning. Progress is saved on this device.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-extrabold text-white/70">
            <span className="rounded-full bg-white/10 px-3 py-1.5">{getVocabularySize().toLocaleString()} words available</span>
            <span className="rounded-full bg-white/10 px-3 py-1.5">40 selected daily</span>
            <span className="rounded-full bg-white/10 px-3 py-1.5">No API required</span>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <button onClick={() => setMode("dictation")} className="rounded-[22px] border-2 border-transparent bg-white p-6 text-left shadow-card transition hover:-translate-y-0.5 hover:border-blue">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e8f6ff] text-2xl">🔊</div>
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-blue">1 · Listen</div>
                <h2 className="mt-1 text-xl font-black text-ink">Word dictation</h2>
                <p className="mt-1 text-sm font-bold leading-relaxed text-muted1">Hear the system voice and type the spelling. No written clue is shown.</p>
              </div>
            </div>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-border1">
              <div className="h-full rounded-full bg-blue" style={{ width: `${Math.round((progress.dictation.index / words.length) * 100)}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-xs font-extrabold text-muted2">
              <span>{progress.dictation.index}/{words.length} completed</span>
              <span>{dictationCorrect} correct</span>
            </div>
          </button>

          <button onClick={() => setMode("meaning")} className="rounded-[22px] border-2 border-transparent bg-white p-6 text-left shadow-card transition hover:-translate-y-0.5 hover:border-purple">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-purpleBg text-2xl">🧠</div>
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-purple">2 · Understand</div>
                <h2 className="mt-1 text-xl font-black text-ink">Meaning challenge</h2>
                <p className="mt-1 text-sm font-bold leading-relaxed text-muted1">Review the harder words and choose the closest meaning from four options.</p>
              </div>
            </div>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-border1">
              <div className="h-full rounded-full bg-purple" style={{ width: `${Math.round((progress.meaning.index / meaningWords.length) * 100)}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-xs font-extrabold text-muted2">
              <span>{progress.meaning.index}/{meaningWords.length} completed</span>
              <span>{meaningCorrect} correct</span>
            </div>
          </button>
        </div>
      </div>
    );
  }

  const modeProgress = progress[mode];
  const modeWords = mode === "dictation" ? words : meaningWords;

  if (modeProgress.completed || modeProgress.index >= modeWords.length) {
    return (
      <TypingResults
        mode={mode}
        attempts={modeProgress.attempts}
        onBack={() => setMode(null)}
        onRetry={() => restartMode(mode)}
      />
    );
  }

  const word = modeWords[modeProgress.index];
  if (mode === "dictation") {
    return (
      <DictationExercise
        key={`${dateKey}:${word.id}`}
        word={word}
        index={modeProgress.index}
        total={modeWords.length}
        pendingAttempt={modeProgress.pendingAttempt}
        onSubmit={(given, correct) => savePendingAttempt("dictation", { wordId: word.id, word: word.word, given, expected: word.word, correct })}
        onContinue={() => advancePendingAttempt("dictation", modeWords.length)}
      />
    );
  }

  return (
    <MeaningExercise
      key={`${dateKey}:${word.id}`}
      word={word}
      words={meaningWords}
      index={modeProgress.index}
      total={modeWords.length}
      pendingAttempt={modeProgress.pendingAttempt}
      onSubmit={(given, correct) => savePendingAttempt("meaning", { wordId: word.id, word: word.word, given, expected: word.gloss, correct })}
      onContinue={() => advancePendingAttempt("meaning", modeWords.length)}
    />
  );
}
