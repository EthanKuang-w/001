"use client";

import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/app-store";
import type { ListeningAnswers } from "../types";
import { LISTENING_AUDIO_DURATION } from "../useListeningSession";
import { ListeningBlankLine } from "./ListeningBlankLine";
import type { Dispatch, SetStateAction } from "react";

type ListeningExerciseProps = {
  label: string;
  answers: ListeningAnswers;
  setAnswers: Dispatch<SetStateAction<ListeningAnswers>>;
  submitted: boolean;
  audioPlaying: boolean;
  audioElapsed: number;
  onToggleAudio: () => void;
  onSubmit: () => void;
  onFinish: () => void;
};

const BLANKS = [
  { before: "Study location: city parks in the", after: "region", num: 1 },
  { before: "Main focus: how animals adapt to", after: "environments", num: 2 },
  { before: "Researchers tracked movement using GPS", after: "", num: 3 },
  { before: "Key finding: increased", after: "diversity in green corridors", num: 4 },
  { before: "Next step: publish results in the", after: "journal", num: 5 },
] as const;

export function ListeningExercise({
  label,
  answers,
  setAnswers,
  submitted,
  audioPlaying,
  audioElapsed,
  onToggleAudio,
  onSubmit,
  onFinish,
}: ListeningExerciseProps) {
  const router = useRouter();
  const isNeedExplainFlagged = useAppStore((state) => state.isNeedExplainFlagged);
  const toggleNeedExplain = useAppStore((state) => state.toggleNeedExplain);
  const remainingSeconds = Math.max(0, LISTENING_AUDIO_DURATION - audioElapsed);
  const audioTimeLeft = `-0:${remainingSeconds.toString().padStart(2, "0")}`;
  const audioProgress = Math.round((audioElapsed / LISTENING_AUDIO_DURATION) * 100);

  return (
    <div className="max-w-[720px] mx-auto bg-white rounded-[20px] shadow-[0_3px_16px_rgba(16,24,43,0.08)] overflow-hidden">
      <div className="bg-ink py-4 px-6 flex items-center gap-3.5">
        <button
          onClick={() => router.push("/")}
          className="w-8 h-8 rounded-[10px] bg-white/[0.12] flex items-center justify-center text-sm text-white shrink-0"
        >
          ✕
        </button>
        <button
          onClick={onToggleAudio}
          className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[15px] shrink-0"
        >
          {audioPlaying ? "⏸" : "▶️"}
        </button>
        <div className="flex-1 h-1.5 bg-white/20 rounded overflow-hidden">
          <div
            className="h-full bg-blue transition-[width] duration-1000 ease-linear"
            style={{ width: `${audioProgress}%` }}
          />
        </div>
        <div className="text-white text-[12.5px] font-extrabold shrink-0">{audioTimeLeft}</div>
        <div className="bg-white/[0.14] text-white text-[11.5px] font-black py-1.5 px-2.5 rounded-lg shrink-0">
          {label}
        </div>
      </div>

      <div className="py-7 px-7 pb-5">
        <div className="text-lg font-black text-ink mb-1">Urban Wildlife Adaptation — Lecture Notes</div>
        <div className="text-[12.5px] text-muted1 font-bold mb-5">
          Complete the notes below. Write ONE WORD ONLY for each answer.
        </div>

        <div className="border border-border1 rounded-2xl p-5.5 leading-[2.5] text-[15.5px] text-text2">
          {BLANKS.map((blank, index) => (
            <span key={blank.num}>
              {index > 0 && <br />}
              <ListeningBlankLine
                before={blank.before}
                after={blank.after}
                num={blank.num}
                answers={answers}
                setAnswers={setAnswers}
                submitted={submitted}
                flagged={isNeedExplainFlagged("listening", blank.num)}
                onFlag={() =>
                  toggleNeedExplain(
                    "listening",
                    blank.num,
                    `听力 (${blank.num})`,
                    `第 ${blank.num} 空`
                  )
                }
              />
            </span>
          ))}
        </div>
      </div>

      <div className="py-4 px-7 pb-7 border-t border-border2">
        <button
          onClick={submitted ? onFinish : onSubmit}
          className={`max-w-[240px] mx-auto block w-full text-white text-center py-[17px] rounded-2xl font-black text-base ${
            submitted
              ? "bg-green shadow-[0_6px_16px_rgba(88,204,2,0.25)]"
              : "bg-ink shadow-elevated hover:bg-[#1c2b4a]"
          }`}
        >
          {submitted ? "SEE RESULTS" : "SUBMIT"}
        </button>
      </div>
    </div>
  );
}
