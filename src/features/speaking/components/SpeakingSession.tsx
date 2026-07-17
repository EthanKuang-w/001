"use client";

import { useRouter } from "next/navigation";
import { CloseHeader } from "@/components/CloseHeader";
import { SPEAKING_FEEDBACK_MOCK, SPEAKING_PART1_Q, SPEAKING_PART2_CARD, SPEAKING_PART3_Q } from "@/data/content";
import type { SpeakingFeedbackState, SpeakingPart } from "../types";

type SpeakingSessionProps = {
  sessionLabel: string;
  part: SpeakingPart;
  isRecording: boolean;
  recordSeconds: number;
  feedbackState: SpeakingFeedbackState;
  onToggleRecording: () => void;
  onStopRecording: () => void;
  onGetFeedback: () => void;
};

export function SpeakingSession({ sessionLabel, part, isRecording, recordSeconds, feedbackState, onToggleRecording, onStopRecording, onGetFeedback }: SpeakingSessionProps) {
  const router = useRouter();

  return (
    <div className="max-w-[640px] mx-auto">
      <CloseHeader title={sessionLabel} />
      <div className="bg-white rounded-2xl p-5.5 shadow-card mb-5.5">
        {part === 2 ? (
          <>
            <div className="text-[15.5px] font-extrabold text-ink mb-3.5">{SPEAKING_PART2_CARD.topic}</div>
            {SPEAKING_PART2_CARD.bullets.map((bullet) => (
              <div key={bullet} className="text-sm text-muted2 font-semibold mb-2 pl-4 relative"><span className="absolute left-0">-</span>{bullet}</div>
            ))}
          </>
        ) : (
          <div className="text-base font-extrabold text-ink leading-relaxed">{part === 3 ? SPEAKING_PART3_Q : SPEAKING_PART1_Q}</div>
        )}
      </div>
      <div className="bg-white rounded-[20px] p-5 sm:p-8 shadow-card flex flex-col items-center gap-4.5">
        <button onClick={onToggleRecording} className="w-[88px] h-[88px] rounded-full flex items-center justify-center text-[34px] transition-transform hover:-translate-y-0.5" style={{ background: isRecording ? "#ef4444" : "#10182b", boxShadow: isRecording ? "0 0 0 10px rgba(239,68,68,0.15)" : "0 6px 16px rgba(16,24,43,0.2)" }}>
          Mic
        </button>
        <div className="text-sm font-extrabold" style={{ color: isRecording ? "#ef4444" : "#8b93a7" }}>
          {isRecording ? `Recording ${recordSeconds}s` : "Tap to record"}
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 w-full">
          <button onClick={onStopRecording} className="flex-1 bg-page text-ink text-center py-3.5 rounded-2xl font-extrabold text-sm">Stop</button>
          <button onClick={onGetFeedback} className="flex-1 bg-ink text-white text-center py-3.5 rounded-2xl font-black text-sm">Get AI feedback</button>
        </div>
        {feedbackState === "loading" && <div className="text-[13.5px] font-extrabold text-muted1">Scoring...</div>}
      </div>
      {feedbackState === "done" && (
        <div className="bg-white rounded-[20px] p-6 shadow-card mt-5">
          <div className="text-xs font-extrabold text-purple bg-purpleBg py-0.5 px-2.5 rounded-lg inline-block">Sample feedback - API pending</div>
          <div className="text-center my-3.5 mb-5"><div className="text-[13px] font-extrabold text-muted1">Estimated band</div><div className="text-[40px] font-black text-ink">{SPEAKING_FEEDBACK_MOCK.band}</div></div>
          {SPEAKING_FEEDBACK_MOCK.subscores.map((score) => (
            <div key={score.label} className="mb-3.5">
              <div className="flex justify-between text-[13px] font-bold text-muted2 mb-1.5"><span>{score.label}</span><span className="font-black text-ink">{score.score}</span></div>
              <div className="h-2 bg-[#eaeef5] rounded-md overflow-hidden"><div className="h-full bg-purple rounded-md" style={{ width: `${Math.round((score.score / 9) * 100)}%` }} /></div>
            </div>
          ))}
          <button onClick={() => router.push("/")} className="w-full mt-4.5 bg-green text-white text-center py-4 rounded-2xl font-black text-[15px] shadow-[0_6px_16px_rgba(88,204,2,0.25)]">Continue</button>
        </div>
      )}
    </div>
  );
}
