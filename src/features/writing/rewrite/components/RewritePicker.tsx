"use client";

import { CloseHeader } from "@/components/CloseHeader";
import type { RewriteSeed } from "../../rewrite-seeds";

type RewritePickerProps = {
  seeds: RewriteSeed[];
  onSelect: (id: string) => void;
};

const DIFFICULTY_LABEL: Record<1 | 2 | 3, string> = {
  1: "入门",
  2: "进阶",
  3: "挑战",
};

export function RewritePicker({ seeds, onSelect }: RewritePickerProps) {
  return (
    <div className="max-w-[720px] mx-auto">
      <CloseHeader title="改写训练 · 一个观点，多种表达" />
      <p className="text-[14px] text-text2 font-semibold mb-4 leading-relaxed">
        选一个观点，用不同句式把同一个意思写好几遍。练的是「同一个想法，换着法说」，语法顺手就熟了。
      </p>
      <div className="flex flex-col gap-3">
        {seeds.map((seed) => (
          <button
            key={seed.id}
            onClick={() => onSelect(seed.id)}
            className="text-left bg-white rounded-2xl p-4.5 shadow-card hover:shadow-elevated transition-shadow border-2 border-transparent hover:border-purple"
          >
            <div className="flex items-center justify-between gap-3 mb-1.5">
              <span className="text-[12px] font-black text-purple bg-[#f3ecff] px-2.5 py-1 rounded-lg">{seed.topic}</span>
              <span className="text-[11px] font-extrabold text-muted2">
                {DIFFICULTY_LABEL[seed.difficulty]} · {seed.taskCards.length} 种句式
              </span>
            </div>
            <div className="text-[15px] font-black text-ink leading-snug">{seed.opinion}</div>
            <div className="text-[13px] text-text2 font-semibold mt-1">{seed.gloss}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
