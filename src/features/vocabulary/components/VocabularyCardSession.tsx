"use client";

import { SessionTopBar } from "@/components/SessionTopBar";
import type { VocabCard } from "@/types";

type VocabularyCardSessionProps = {
  card: VocabCard;
  deckLabel: string;
  index: number;
  total: number;
  flipped: boolean;
  onFlip: () => void;
  onAnswer: (known: boolean) => void;
};

export function VocabularyCardSession({ card, deckLabel, index, total, flipped, onFlip, onAnswer }: VocabularyCardSessionProps) {
  const progressPct = Math.round((index / (total || 1)) * 100);

  return (
    <div className="max-w-[480px] mx-auto">
      <SessionTopBar progressPct={progressPct} />
      <div className="text-center text-[12.5px] font-extrabold text-muted1 mb-3.5">{deckLabel} · Card {index + 1} of {total}</div>
      <div onClick={onFlip} className="w-full h-[400px] bg-white rounded-4xl shadow-popCard flex flex-col items-center justify-center p-8 cursor-pointer relative text-center">
        <div className="absolute top-[22px] left-[22px] text-[11.5px] font-black py-1.5 px-3 rounded-[10px] tracking-wide" style={{ background: card.tagBg, color: card.tagColor }}>{card.topic}</div>
        {!flipped ? (
          <><div className="text-[42px] font-black text-ink">{card.word}</div><div className="mt-6 text-xs font-extrabold text-muted3 tracking-wide">CLICK TO FLIP</div></>
        ) : (
          <><div className="text-[28px] font-black text-ink mb-4">{card.chinese}</div><div className="text-[15px] text-muted2 font-semibold leading-relaxed italic">&quot;{card.example}&quot;</div></>
        )}
      </div>
      <div className="flex gap-4 py-6 justify-center">
        <button onClick={() => onAnswer(false)} className="w-[68px] h-[68px] rounded-2xl bg-white flex items-center justify-center text-[28px] border-2 border-redBg2 text-red shadow-[0_6px_16px_rgba(239,68,68,0.18)] hover:bg-[#fff0f1]">✕</button>
        <button onClick={() => onAnswer(true)} className="w-[68px] h-[68px] rounded-2xl bg-white flex items-center justify-center text-[28px] border-2 border-[#cdeecb] text-green2 shadow-[0_6px_16px_rgba(34,197,94,0.18)] hover:bg-[#f0fbee]">✓</button>
      </div>
      <div className="text-center text-xs text-muted3 font-bold">✕ don&apos;t know · ✓ know</div>
    </div>
  );
}
