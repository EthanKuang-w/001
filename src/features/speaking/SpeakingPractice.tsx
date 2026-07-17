"use client";

import { useState } from "react";
import { XP_SPEAKING_FEEDBACK } from "@/lib/scoring";
import { useAppStore } from "@/store/app-store";
import { SpeakingPicker } from "./components/SpeakingPicker";
import { SpeakingSession } from "./components/SpeakingSession";
import type { SpeakingFeedbackState, SpeakingPart, SpeakingStage } from "./types";

export function SpeakingPractice() {
  const addXP = useAppStore((state) => state.addXP);
  const markDoneToday = useAppStore((state) => state.markDoneToday);
  const [stage, setStage] = useState<SpeakingStage>("picker");
  const [selectedPart, setSelectedPart] = useState<SpeakingPart | null>(null);
  const [sessionLabel, setSessionLabel] = useState("Speaking - Part 2");
  const [part, setPart] = useState<SpeakingPart>(2);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [feedbackState, setFeedbackState] = useState<SpeakingFeedbackState>("idle");

  function startSession(label: string, partNumber: SpeakingPart) {
    setSessionLabel(label);
    setPart(partNumber);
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
      <SpeakingSession
        sessionLabel={sessionLabel}
        part={part}
        isRecording={isRecording}
        recordSeconds={recordSeconds}
        feedbackState={feedbackState}
        onToggleRecording={toggleRecording}
        onStopRecording={() => setIsRecording(false)}
        onGetFeedback={getSpeakingFeedback}
      />
    );
  }

  return <SpeakingPicker selectedPart={selectedPart} onSelectPart={setSelectedPart} onStartSession={startSession} />;
}
