"use client";

import { useState } from "react";
import { SessionTopBar } from "@/components/SessionTopBar";
import { countWords } from "@/lib/scoring";
import type { GrammarTaskCard, RewriteSeed } from "../../rewrite-seeds";

type RewriteWorkspaceProps = {
  seed: RewriteSeed;
  cards: GrammarTaskCard[];
  onComplete: (result: { attempted: number; total: number; answers: string[] }) => void;
};

function normalise(text: string): string {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

// 一次一张句式卡（Duolingo 式），配进度条。原观点一直摆在上面当参照。
export function RewriteWorkspace({ seed, cards, onComplete }: RewriteWorkspaceProps) {
  const total = seed.taskCards.length;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>(() => seed.taskCards.map(() => ""));
  const [showExample, setShowExample] = useState(false);
  const [showConcept, setShowConcept] = useState(false);

  const card = cards.find((c) => c.id === seed.taskCards[index]);
  const current = answers[index];
  const isLast = index === total - 1;
  const baseline = normalise(seed.opinion);

  // 本地判断：非空且和原句不一样，就算「写出了一种新表达」。真正对错见 B3。
  const looksRewritten = normalise(current) !== "" && normalise(current) !== baseline;

  function setCurrent(text: string) {
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = text;
      return next;
    });
  }

  function go(nextIndex: number) {
    setShowExample(false);
    setShowConcept(false);
    setIndex(nextIndex);
  }

  function finish() {
    const attempted = answers.filter((a) => {
      const n = normalise(a);
      return n !== "" && n !== baseline;
    }).length;
    onComplete({ attempted, total, answers });
  }

  const progressPct = Math.round((index / total) * 100);

  if (!card) {
    return <div className="max-w-[720px] mx-auto text-center text-text2 font-semibold py-10">这道题引用的句式卡不见了，去 /admin/rewrite 检查一下。</div>;
  }

  return (
    <div className="max-w-[720px] mx-auto">
      <SessionTopBar progressPct={progressPct} />

      <div className="bg-white rounded-2xl p-4.5 shadow-card mb-4">
        <div className="text-[11px] font-black text-muted2 tracking-wide mb-1">
          原观点 · 第 {index + 1} / {total} 种写法
        </div>
        <div className="text-[15px] font-black text-ink leading-snug">{seed.opinion}</div>
        <div className="text-[13px] text-text2 font-semibold mt-1">{seed.gloss}</div>
      </div>

      <div className="bg-[#f7f3ff] rounded-2xl p-4.5 mb-3 border-2 border-[#e7dcff]">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="text-[15px] font-black text-purple">{card.label}</div>
          <button onClick={() => setShowConcept((v) => !v)} className="text-[11px] font-extrabold text-purple shrink-0">
            {showConcept ? "收起" : "这是什么？"}
          </button>
        </div>
        {showConcept && (
          <div className="mb-2.5 text-[13px] text-[#6d3fc7] font-semibold leading-relaxed bg-white rounded-xl px-3.5 py-2.5 border border-[#e7dcff]">
            {card.concept}
          </div>
        )}
        <div className="text-[13.5px] text-text2 font-semibold leading-relaxed">{card.hint}</div>
        {showExample && (
          <div className="mt-2.5 text-[13.5px] text-ink font-bold bg-white rounded-xl px-3.5 py-2.5 border border-[#e7dcff]">
            例：{card.example}
          </div>
        )}
        <button onClick={() => setShowExample((v) => !v)} className="mt-2.5 text-[12.5px] font-extrabold text-purple">
          {showExample ? "收起例句" : "看个例句"}
        </button>
      </div>

      <textarea
        value={current}
        onChange={(event) => setCurrent(event.target.value)}
        placeholder="用这种句式，把上面的观点重新写一遍…"
        className="w-full min-h-[120px] text-[15px] text-ink py-4 px-4 rounded-2xl border-2 border-border1 outline-none font-semibold leading-relaxed resize-y focus:border-purple"
      />

      <div className="flex items-center justify-between gap-3 mt-3">
        <button
          onClick={() => go(index - 1)}
          disabled={index === 0}
          className="py-3 px-5 rounded-2xl font-black text-[14px] text-text2 disabled:opacity-30"
        >
          上一句
        </button>

        <div className="flex items-center gap-2.5">
          <span className="text-[12px] font-extrabold" style={{ color: looksRewritten ? "#16a34a" : "#8b93a7" }}>
            {countWords(current)} words
          </span>
          {isLast ? (
            <button onClick={finish} className="bg-ink text-white py-3.5 px-7 rounded-2xl font-black text-[15px] shadow-elevated hover:bg-[#1c2b4a]">
              检查
            </button>
          ) : (
            <button onClick={() => go(index + 1)} className="bg-purple text-white py-3.5 px-7 rounded-2xl font-black text-[15px] shadow-elevated">
              下一句
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
