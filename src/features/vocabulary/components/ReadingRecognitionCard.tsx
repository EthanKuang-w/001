"use client";

import { useEffect, useState } from "react";
import type { ReadingVocabularyEntry } from "../types";

type Props = { card: ReadingVocabularyEntry; index: number; total: number; sourceTitle: string; revealed: boolean; onBack: () => void; onDescribe: (description: string) => void; onDontKnow: () => void; onContinue: () => void };

export function ReadingRecognitionCard({ card, index, total, sourceTitle, revealed, onBack, onDescribe, onDontKnow, onContinue }: Props) {
  const [mode, setMode] = useState<"choice" | "describe">("choice");
  const [description, setDescription] = useState("");
  useEffect(() => { setMode("choice"); setDescription(""); }, [card.id]);
  const progress = Math.round((index / Math.max(total, 1)) * 100);

  return <div className="mx-auto max-w-[680px]">
    <div className="mb-5 flex items-center gap-4"><button onClick={onBack} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl font-black text-ink shadow-card">×</button><div className="h-3 flex-1 overflow-hidden rounded-full bg-[#e1e5ee]"><div className="h-full rounded-full bg-purple transition-all" style={{ width: `${progress}%` }} /></div></div>
    <div className="mb-4 text-center text-xs font-extrabold text-muted1">{sourceTitle} · Word {index + 1} of {total}</div>
    <div className="min-h-[430px] rounded-[28px] bg-white p-7 shadow-popCard sm:p-10">
      <div className="flex flex-wrap items-center justify-between gap-2"><span className="rounded-xl bg-[#eee8ff] px-3 py-1.5 text-xs font-black text-purple">READING RECOGNITION</span>{card.partOfSpeech && <span className="text-xs font-extrabold text-muted1">{card.partOfSpeech}</span>}</div>
      <div className="mt-12 text-center"><div className="break-words text-[38px] font-black text-ink sm:text-[46px]">{card.word}</div>{card.phonetic && <div className="mt-2 text-sm font-bold text-muted1">/{card.phonetic}/</div>}</div>
      {revealed ? <div className="mt-9 rounded-2xl bg-[#f7f4ff] p-5 text-left"><div className="text-xs font-black tracking-wider text-purple">MEANING</div><div className="mt-2 text-xl font-black text-ink">{card.definition}</div>{card.englishContext && <div className="mt-4 border-t border-[#e5defa] pt-4 text-sm font-semibold italic leading-relaxed text-muted2">“{card.englishContext}”</div>}<button onClick={onContinue} className="mt-5 w-full rounded-xl bg-purple px-5 py-3 font-black text-white">Continue</button></div> : mode === "describe" ? <form className="mt-8" onSubmit={(event) => { event.preventDefault(); const value = description.trim(); if (value) onDescribe(value); }}><label className="mb-2 block text-sm font-black text-ink">Describe its meaning in your own words</label><textarea autoFocus value={description} onChange={(event) => setDescription(event.target.value)} rows={5} placeholder="Write a definition, explanation, synonym, or an example…" className="w-full resize-none rounded-2xl border-2 border-[#e2e5ee] p-4 text-sm font-semibold text-ink outline-none focus:border-purple" /><div className="mt-3 flex gap-3"><button type="button" onClick={() => setMode("choice")} className="rounded-xl border-2 border-[#e3e6ee] px-5 py-3 font-black text-muted2">Cancel</button><button disabled={!description.trim()} className="flex-1 rounded-xl bg-green2 px-5 py-3 font-black text-white disabled:cursor-not-allowed disabled:opacity-40">Save description</button></div></form> : <div className="mt-14"><p className="text-center text-sm font-bold text-muted1">Can you explain this word without seeing the answer?</p><div className="mt-5 grid grid-cols-2 gap-4"><button onClick={onDontKnow} className="rounded-2xl border-2 border-[#f3cfd3] bg-[#fffafa] px-4 py-4 font-black text-red hover:bg-[#fff0f1]">I don’t know</button><button onClick={() => setMode("describe")} className="rounded-2xl border-2 border-[#cdeecb] bg-[#fbfffb] px-4 py-4 font-black text-green2 hover:bg-[#f0fbee]">I know</button></div></div>}
    </div>
  </div>;
}
