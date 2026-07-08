"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CloseHeader } from "@/components/CloseHeader";
import { SPEAKING_FEEDBACK_MOCK, SPEAKING_PART1_Q, SPEAKING_PART2_CARD, SPEAKING_PART3_Q, SPEAKING_TOPICS } from "@/data/content";
import { useAppStore } from "@/store/app-store";
import { XP_SPEAKING_FEEDBACK } from "@/lib/scoring";

type Stage = "picker" | "practice";
type FeedbackState = "idle" | "loading" | "done";

const PART_LABELS: Record<number, string> = { 1: "Q and A", 2: "Cue card", 3: "Discussion" };

export default function SpeakingPage() {
  const router = useRouter();
  const addXP = useAppStore((s) => s.addXP);
  const markDoneToday = useAppStore((s) => s.markDoneToday);
  const [stage, setStage] = useState<Stage>("picker");
  const [selectedPart, setSelectedPart] = useState<1 | 2 | 3 | null>(null);
  const [sessionLabel, setSessionLabel] = useState("Speaking - Part 2");
  const [part, setPart] = useState<1 | 2 | 3>(2);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [feedbackState, setFeedbackState] = useState<FeedbackState>("idle");

  function startSession(label: string, partNum: 1 | 2 | 3) {
    setSessionLabel(label);
    setPart(partNum);
    setIsRecording(false);
    setRecordSeconds(0);
    setFeedbackState("idle");
    setStage("practice");
  }

  function toggleRecording() {
    setIsRecording((value) => !value);
    if (!isRecording) setRecordSeconds(0);
  }

  function getSpeakingFeedback() {
    setFeedbackState("loading");
    setTimeout(() => {
      setFeedbackState("done");
      addXP(XP_SPEAKING_FEEDBACK);
      markDoneToday("speaking");
    }, 600);
  }

  if (stage === "practice") {
    return (
      <div className="max-w-[640px] mx-auto">
        <CloseHeader title={sessionLabel} />
        <div className="bg-white rounded-2xl p-5.5 shadow-card mb-5.5">
          {part === 2 ? (
            <>
              <div className="text-[15.5px] font-extrabold text-ink mb-3.5">{SPEAKING_PART2_CARD.topic}</div>
              {SPEAKING_PART2_CARD.bullets.map((b) => (
                <div key={b} className="text-sm text-muted2 font-semibold mb-2 pl-4 relative">
                  <span className="absolute left-0">-</span>
                  {b}
                </div>
              ))}
            </>
          ) : (
            <div className="text-base font-extrabold text-ink leading-relaxed">{part === 3 ? SPEAKING_PART3_Q : SPEAKING_PART1_Q}</div>
          )}
        </div>

        <div className="bg-white rounded-[20px] p-5 sm:p-8 shadow-card flex flex-col items-center gap-4.5">
          <button
            onClick={toggleRecording}
            className="w-[88px] h-[88px] rounded-full flex items-center justify-center text-[34px] transition-transform hover:-translate-y-0.5"
            style={{ background: isRecording ? "#ef4444" : "#10182b", boxShadow: isRecording ? "0 0 0 10px rgba(239,68,68,0.15)" : "0 6px 16px rgba(16,24,43,0.2)" }}
          >
            Mic
          </button>
          <div className="text-sm font-extrabold" style={{ color: isRecording ? "#ef4444" : "#8b93a7" }}>
            {isRecording ? `Recording ${recordSeconds}s` : "Tap to record"}
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 w-full">
            <button onClick={() => setIsRecording(false)} className="flex-1 bg-page text-ink text-center py-3.5 rounded-2xl font-extrabold text-sm">Stop</button>
            <button onClick={getSpeakingFeedback} className="flex-1 bg-ink text-white text-center py-3.5 rounded-2xl font-black text-sm">Get AI feedback</button>
          </div>
          {feedbackState === "loading" && <div className="text-[13.5px] font-extrabold text-muted1">Scoring...</div>}
        </div>

        {feedbackState === "done" && (
          <div className="bg-white rounded-[20px] p-6 shadow-card mt-5">
            <div className="text-xs font-extrabold text-purple bg-purpleBg py-0.5 px-2.5 rounded-lg inline-block">Sample feedback - API pending</div>
            <div className="text-center my-3.5 mb-5">
              <div className="text-[13px] font-extrabold text-muted1">Estimated band</div>
              <div className="text-[40px] font-black text-ink">{SPEAKING_FEEDBACK_MOCK.band}</div>
            </div>
            {SPEAKING_FEEDBACK_MOCK.subscores.map((sc) => (
              <div key={sc.label} className="mb-3.5">
                <div className="flex justify-between text-[13px] font-bold text-muted2 mb-1.5">
                  <span>{sc.label}</span>
                  <span className="font-black text-ink">{sc.score}</span>
                </div>
                <div className="h-2 bg-[#eaeef5] rounded-md overflow-hidden">
                  <div className="h-full bg-purple rounded-md" style={{ width: `${Math.round((sc.score / 9) * 100)}%` }} />
                </div>
              </div>
            ))}
            <button onClick={() => router.push("/")} className="w-full mt-4.5 bg-green text-white text-center py-4 rounded-2xl font-black text-[15px] shadow-[0_6px_16px_rgba(88,204,2,0.25)]">Continue</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-[900px] mx-auto">
      <CloseHeader title="Speaking" />
      <div className="text-[13px] text-muted1 font-bold mb-5">Choose a part and topic to start speaking practice.</div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-7">
        {([1, 2, 3] as const).map((num) => {
          const isSelected = selectedPart === num;
          return (
            <button key={num} onClick={() => setSelectedPart(num)} className="rounded-2xl py-5 px-5 text-center border-2 transition-transform hover:-translate-y-0.5" style={{ background: isSelected ? "#ef4444" : "#fff", color: isSelected ? "#fff" : "#10182b", borderColor: isSelected ? "#ef4444" : "#e3e7f0" }}>
              <div className="font-black text-base mb-1">Part {num}</div>
              <div className="text-xs font-bold opacity-[0.85]">{PART_LABELS[num]}</div>
            </button>
          );
        })}
      </div>
      {selectedPart && (
        <>
          <div className="text-[13px] font-black text-muted1 tracking-wide mb-2.5">Part {selectedPart} topics</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(SPEAKING_TOPICS[selectedPart] || []).map((title) => (
              <button key={title} onClick={() => startSession(`Part ${selectedPart} - ${title}`, selectedPart)} className="bg-white rounded-2xl py-4 px-4.5 shadow-card text-left border-l-[3px] border-red transition-transform hover:-translate-y-0.5 hover:shadow-lg">
                <div className="font-extrabold text-ink text-sm">{title}</div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}