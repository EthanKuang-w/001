"use client";

import { Confetti } from "@/components/Confetti";
import type { RewriteJudgeItem } from "@/server/scoring/rewrite-scoring";

type RewriteResultsProps = {
  xp: number;
  aiAvailable: boolean;
  items: RewriteJudgeItem[];
  fallbackAttempted: number;
  onRetry: () => void;
};

const VERDICT_STYLE: Record<RewriteJudgeItem["verdict"], { label: string; bg: string; text: string }> = {
  pass: { label: "✓ 过关", bg: "bg-greenBg", text: "text-green3" },
  partial: { label: "△ 部分对", bg: "bg-amberBg", text: "text-amberDark" },
  fail: { label: "✕ 没对上", bg: "bg-redBg", text: "text-red" },
};

// 改写训练的结算页：有 AI 判卷结果就逐句给点评，没配置 AI 就退回本地统计，不编造判断。
export function RewriteResults({ xp, aiAvailable, items, fallbackAttempted, onRetry }: RewriteResultsProps) {
  return (
    <div className="max-w-[720px] mx-auto relative overflow-hidden min-h-[600px] flex flex-col">
      <Confetti />

      <div className="text-center mt-3.5 relative z-10">
        <div className="text-[58px]">🎉</div>
        <div className="text-2xl font-black text-ink mt-1.5">Nice rewriting!</div>
        <div className="inline-flex items-center gap-1.5 bg-amberBg text-amberDark font-black text-2xl px-5 py-2 rounded-2xl mt-4 animate-popIn">
          +{xp} XP
        </div>
      </div>

      {!aiAvailable ? (
        <div className="my-6 relative z-10 bg-[#f3ecff] rounded-2xl p-4.5 text-center">
          <div className="text-[28px] font-black text-purple">{fallbackAttempted}</div>
          <div className="text-xs font-extrabold text-[#6d3fc7]">种不同表达</div>
          <div className="text-[12px] text-text2 font-semibold mt-2">AI 判卷未配置，暂时只统计写了几种不同表达</div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto relative z-10 my-4 flex flex-col gap-2.5">
          {items.map((item) => {
            const style = VERDICT_STYLE[item.verdict];
            return (
              <div key={item.structureId} className="bg-white rounded-2xl p-4 shadow-card">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[12px] font-black text-purple">{item.structureLabel}</span>
                  <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-lg ${style.bg} ${style.text}`}>{style.label}</span>
                </div>
                <div className="text-[13.5px] text-ink font-bold mb-1">{item.studentAnswer || "(空白)"}</div>
                <div className="text-[12.5px] text-text2 font-semibold">{item.feedback}</div>
                {item.fixedExample && (
                  <div className="mt-1.5 text-[12.5px] text-ink font-bold bg-[#f7f3ff] rounded-xl px-3 py-2 border border-[#e7dcff]">
                    参考：{item.fixedExample}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <button
        onClick={onRetry}
        className="bg-ink text-white py-4 rounded-2xl font-black text-[15px] shadow-elevated hover:bg-[#1c2b4a] mt-2 relative z-10"
      >
        再练一次
      </button>
    </div>
  );
}
