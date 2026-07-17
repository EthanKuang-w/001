"use client";

import { CloseHeader } from "@/components/CloseHeader";
import { SPEAKING_TOPICS } from "@/data/content";
import type { SpeakingPart } from "../types";

const PART_LABELS: Record<SpeakingPart, string> = { 1: "Q and A", 2: "Cue card", 3: "Discussion" };

type SpeakingPickerProps = {
  selectedPart: SpeakingPart | null;
  onSelectPart: (part: SpeakingPart) => void;
  onStartSession: (label: string, part: SpeakingPart) => void;
};

export function SpeakingPicker({ selectedPart, onSelectPart, onStartSession }: SpeakingPickerProps) {
  return (
    <div className="max-w-[900px] mx-auto">
      <CloseHeader title="Speaking" />
      <div className="text-[13px] text-muted1 font-bold mb-5">Choose a part and topic to start speaking practice.</div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-7">
        {([1, 2, 3] as const).map((part) => {
          const isSelected = selectedPart === part;
          return (
            <button key={part} onClick={() => onSelectPart(part)} className="rounded-2xl py-5 px-5 text-center border-2 transition-transform hover:-translate-y-0.5" style={{ background: isSelected ? "#ef4444" : "#fff", color: isSelected ? "#fff" : "#10182b", borderColor: isSelected ? "#ef4444" : "#e3e7f0" }}>
              <div className="font-black text-base mb-1">Part {part}</div>
              <div className="text-xs font-bold opacity-[0.85]">{PART_LABELS[part]}</div>
            </button>
          );
        })}
      </div>
      {selectedPart && (
        <>
          <div className="text-[13px] font-black text-muted1 tracking-wide mb-2.5">Part {selectedPart} topics</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(SPEAKING_TOPICS[selectedPart] || []).map((title) => (
              <button key={title} onClick={() => onStartSession(`Part ${selectedPart} - ${title}`, selectedPart)} className="bg-white rounded-2xl py-4 px-4.5 shadow-card text-left border-l-[3px] border-red transition-transform hover:-translate-y-0.5 hover:shadow-lg">
                <div className="font-extrabold text-ink text-sm">{title}</div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
