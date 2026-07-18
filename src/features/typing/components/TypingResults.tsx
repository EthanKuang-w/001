"use client";

import type { TrainingMode, VocabularyAttempt } from "../types";

type Props = {
  mode: TrainingMode;
  attempts: VocabularyAttempt[];
  onBack: () => void;
  onRetry: () => void;
};

export function TypingResults({ mode, attempts, onBack, onRetry }: Props) {
  const correct = attempts.filter((attempt) => attempt.correct).length;
  const wrong = attempts.filter((attempt) => !attempt.correct);
  const percent = attempts.length ? Math.round((correct / attempts.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-[580px]">
      <div className="rounded-[26px] bg-white p-7 text-center shadow-card">
        <div className="text-5xl">🎉</div>
        <h1 className="mt-3 text-2xl font-black text-ink">{mode === "dictation" ? "Dictation complete" : "Meaning challenge complete"}</h1>
        <div className="mt-5 text-5xl font-black text-blue">{percent}%</div>
        <p className="mt-1 font-bold text-muted1">{correct} of {attempts.length} correct</p>
      </div>

      {wrong.length > 0 && (
        <div className="mt-5">
          <h2 className="mb-2 text-sm font-black uppercase tracking-wide text-muted2">Review these words</h2>
          <div className="max-h-[320px] space-y-2 overflow-y-auto">
            {wrong.map((attempt) => (
              <div key={attempt.wordId} className="rounded-2xl bg-white px-4 py-3 shadow-card">
                <div className="font-black text-ink">{attempt.word}</div>
                <div className="mt-0.5 text-sm font-bold text-muted1">Your answer: {attempt.given || "(blank)"}</div>
                <div className="text-sm font-extrabold text-green3">Correct: {attempt.expected}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-5 flex gap-3">
        <button onClick={onRetry} className="flex-1 rounded-2xl bg-white py-3.5 font-black text-ink shadow-card">Retry</button>
        <button onClick={onBack} className="flex-1 rounded-2xl bg-green py-3.5 font-black text-white shadow-elevated">Done</button>
      </div>
    </div>
  );
}
