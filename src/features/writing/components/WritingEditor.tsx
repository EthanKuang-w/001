"use client";

import { CloseHeader } from "@/components/CloseHeader";

type WritingEditorProps = {
  sessionLabel: string;
  prompt: string;
  text: string;
  wordCount: number;
  targetWords: number;
  onTextChange: (text: string) => void;
  onSubmit: () => void;
};

export function WritingEditor({ sessionLabel, prompt, text, wordCount, targetWords, onTextChange, onSubmit }: WritingEditorProps) {
  return (
    <div className="max-w-[720px] mx-auto">
      <CloseHeader title={sessionLabel} />
      <div className="bg-white rounded-2xl py-5 px-5.5 shadow-card mb-4.5 text-[14.5px] text-text2 font-bold leading-relaxed">
        {prompt}
      </div>
      <textarea
        value={text}
        onChange={(event) => onTextChange(event.target.value)}
        placeholder="Start writing your essay here..."
        className="w-full min-h-[320px] text-[15px] text-ink py-5 px-5 rounded-2xl border-2 border-border1 outline-none font-semibold leading-relaxed resize-y"
      />
      <div className="flex justify-between items-center mt-3">
        <div className="text-[13px] font-extrabold" style={{ color: wordCount >= targetWords ? "#16a34a" : "#8b93a7" }}>
          {wordCount} / {targetWords} words
        </div>
        <button onClick={onSubmit} className="bg-ink text-white text-center py-3.5 px-7 rounded-2xl font-black text-[15px] shadow-elevated hover:bg-[#1c2b4a]">
          SUBMIT ESSAY
        </button>
      </div>
    </div>
  );
}
