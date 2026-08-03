"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Confetti } from "./Confetti";
import { useAppStore } from "@/store/app-store";
import type { PracticeSkill, WrongItem } from "@/types";

interface ResultsPanelProps {
  headline: string;
  xp: number;
  correct: number;
  wrongItems: WrongItem[];
  isWriting?: boolean;
  metricLabel?: string;
  onRetry: () => void;
}

// Shared "Results" screen, reused across Vocabulary/Typing/Listening/
// Reading/Writing. Speaking has its own inline feedback panel instead
// (see the speaking page) and doesn't route through here.
export function ResultsPanel({ headline, xp, correct, wrongItems, isWriting, metricLabel, onRetry }: ResultsPanelProps) {
  const router = useRouter();
  const [reviewAdded, setReviewAdded] = useState(false);
  const isNeedExplainFlagged = useAppStore((s) => s.isNeedExplainFlagged);
  const toggleNeedExplain = useAppStore((s) => s.toggleNeedExplain);
  const hasWrongItems = wrongItems.length > 0;

  return (
    <div className="max-w-[480px] mx-auto relative overflow-hidden min-h-[600px] flex flex-col">
      <Confetti />

      <div className="text-center mt-3.5 relative z-10">
        <div className="text-[58px]">🎉</div>
        <div className="text-2xl font-black text-ink mt-1.5">{headline}</div>
        <div className="inline-flex items-center gap-1.5 bg-amberBg text-amberDark font-black text-2xl px-5 py-2 rounded-2xl mt-4 animate-popIn">
          +{xp} XP
        </div>
      </div>

      {!isWriting ? (
        <div className="flex gap-3.5 my-6 relative z-10">
          <div className="flex-1 bg-greenBg rounded-2xl p-4 text-center">
            <div className="text-[28px] font-black text-green3">{correct}</div>
            <div className="text-xs font-extrabold text-[#3d7a34]">✓ Correct</div>
          </div>
          <div className="flex-1 bg-redBg rounded-2xl p-4 text-center">
            <div className="text-[28px] font-black text-red">{wrongItems.length}</div>
            <div className="text-xs font-extrabold text-[#a13c3c]">✕ Wrong</div>
          </div>
        </div>
      ) : (
        <div className="my-6 relative z-10 bg-[#f3ecff] rounded-2xl p-4.5 text-center">
          <div className="text-[28px] font-black text-purple">{correct}</div>
          <div className="text-xs font-extrabold text-[#6d3fc7]">{metricLabel ?? "words written"}</div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto relative z-10 max-h-[260px]">
        {hasWrongItems && (
          <>
            <div className="text-[13px] font-black text-muted2 mb-2 tracking-wide">REVIEW THESE</div>
            {wrongItems.map((w, i) => {
              const canFlag = !!w.skill && w.num !== undefined;
              const flagged = canFlag ? isNeedExplainFlagged(w.skill as PracticeSkill, w.num!) : false;
              return (
                <div
                  key={i}
                  className="bg-white rounded-2xl py-3.5 px-4 mb-2 shadow-[0_2px_8px_rgba(16,24,43,0.06)] flex justify-between items-center gap-2.5"
                >
                  <span className="font-extrabold text-ink text-sm line-through decoration-red">{w.given}</span>
                  <span className="font-black text-green3 text-sm flex-1">{w.correct}</span>
                  {canFlag && (
                    <button
                      title="标记需要老师讲解"
                      onClick={() => toggleNeedExplain(w.skill as PracticeSkill, w.num!, w.label ?? "", w.text ?? "")}
                      className="shrink-0 text-[15px]"
                      style={{ opacity: flagged ? 1 : 0.25 }}
                    >
                      🚩
                    </button>
                  )}
                </div>
              );
            })}
          </>
        )}
      </div>

      <div className="relative z-10 mt-2.5">
        {hasWrongItems && (
          <button
            onClick={() => setReviewAdded(true)}
            className="w-full text-center py-3.5 rounded-2xl font-black text-[15px] mb-2.5 border-2 border-ink"
            style={{ color: reviewAdded ? "#58cc02" : "#10182b" }}
          >
            {reviewAdded ? "Added ✓" : "Add to Review"}
          </button>
        )}
        <div className="flex gap-2.5">
          <button
            onClick={onRetry}
            className="flex-1 bg-page text-ink text-center py-3.5 rounded-2xl font-black text-[15px]"
          >
            Retry
          </button>
          <button
            onClick={() => router.push("/")}
            className="flex-1 bg-green text-white text-center py-3.5 rounded-2xl font-black text-[15px] shadow-[0_6px_16px_rgba(88,204,2,0.25)]"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
