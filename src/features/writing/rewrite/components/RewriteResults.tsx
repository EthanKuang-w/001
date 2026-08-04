"use client";

import { useState, type ReactNode } from "react";
import { Confetti } from "@/components/Confetti";
import type { GrammarErrorItem, RewriteJudgeItem } from "@/server/scoring/rewrite-scoring";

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

// 把 grammarErrors 里的原句片段在学生答案里定位出来，方便直接在句子里标红。
function renderHighlightedAnswer(text: string, errors: GrammarErrorItem[]): ReactNode {
  if (!text) return null;
  const ranges: { start: number; end: number; fix: string }[] = [];
  for (const e of errors) {
    if (!e.quote) continue;
    const start = text.indexOf(e.quote);
    if (start === -1) continue;
    ranges.push({ start, end: start + e.quote.length, fix: e.fix });
  }
  ranges.sort((a, b) => a.start - b.start);
  const merged: typeof ranges = [];
  for (const r of ranges) {
    const last = merged.at(-1);
    if (last && r.start < last.end) continue; // 跳过重叠片段
    merged.push(r);
  }
  if (merged.length === 0) return text;

  const nodes: ReactNode[] = [];
  let cursor = 0;
  merged.forEach((r, i) => {
    if (r.start > cursor) nodes.push(<span key={`t${i}`}>{text.slice(cursor, r.start)}</span>);
    nodes.push(
      <span key={`e${i}`} title={`改成：${r.fix}`} className="bg-redBg text-red underline decoration-red decoration-wavy underline-offset-2">
        {text.slice(r.start, r.end)}
      </span>,
    );
    cursor = r.end;
  });
  if (cursor < text.length) nodes.push(<span key="tail">{text.slice(cursor)}</span>);
  return nodes;
}

// 改写训练的结算页：有 AI 判卷结果就逐句给点评，没配置 AI 就退回本地统计，不编造判断。
export function RewriteResults({ xp, aiAvailable, items, fallbackAttempted, onRetry }: RewriteResultsProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  function toggle(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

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
            const expanded = expandedIds.has(item.structureId);
            return (
              <div key={item.structureId} className="bg-white rounded-2xl p-4 shadow-card">
                <button onClick={() => toggle(item.structureId)} className="w-full flex items-center justify-between gap-2 mb-1.5 text-left">
                  <span className="text-[12px] font-black text-purple">{item.structureLabel}</span>
                  <span className="flex items-center gap-2">
                    <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-lg ${style.bg} ${style.text}`}>{style.label}</span>
                    <span className="text-[11px] font-extrabold text-muted2">{expanded ? "收起 ▲" : "查看 ▼"}</span>
                  </span>
                </button>

                {!expanded ? (
                  <div className="text-[13px] text-text2 font-semibold truncate">{item.studentAnswer || "(空白)"}</div>
                ) : (
                  <>
                    <div className="text-[13.5px] text-ink font-bold mb-1 leading-relaxed">
                      {item.studentAnswer ? renderHighlightedAnswer(item.studentAnswer, item.grammarErrors) : "(空白)"}
                    </div>

                    {item.verdict === "pass" ? (
                      <div className="text-[12.5px] text-green3 font-semibold bg-greenBg rounded-xl px-3 py-2">
                        ✓ 写得不错：{item.structureNote}
                      </div>
                    ) : (
                      <div className="text-[12.5px] text-text2 font-semibold">{item.structureNote}</div>
                    )}

                    {item.grammarErrors.length > 0 && (
                      <div className="mt-2 flex flex-col gap-1.5">
                        {item.grammarErrors.map((ge, i) => (
                          <div key={i} className="text-[12px] font-semibold bg-redBg rounded-xl px-3 py-2">
                            <span className="line-through decoration-red text-red">{ge.quote}</span>
                            <span className="text-text2"> → </span>
                            <span className="text-ink font-bold">{ge.fix}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {!item.meaningPreserved && item.meaningNote && (
                      <div className="mt-2 text-[12px] text-text2 font-semibold bg-amberBg rounded-xl px-3 py-2">
                        意思跑偏：{item.meaningNote}
                      </div>
                    )}

                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-lg bg-[#f3ecff] text-purple">
                        词汇多样性 {item.lexicalDiversity.score}/2
                      </span>
                      {item.connectorVariety.used && (
                        <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-lg bg-[#f3ecff] text-purple">
                          连接词：{item.connectorVariety.used}
                          {item.connectorVariety.isRepetitive ? "（重复）" : ""}
                        </span>
                      )}
                      {item.band9Gap.estimatedBand && (
                        <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-lg bg-[#f3ecff] text-purple">
                          预估 Band {item.band9Gap.estimatedBand}
                        </span>
                      )}
                    </div>

                    {item.lexicalDiversity.note && <div className="mt-2 text-[12px] text-text2 font-semibold">{item.lexicalDiversity.note}</div>}
                    {item.connectorVariety.isRepetitive && item.connectorVariety.suggestion && (
                      <div className="mt-1 text-[12px] text-text2 font-semibold">换个说法：{item.connectorVariety.suggestion}</div>
                    )}
                    {item.band9Gap.gapNote && <div className="mt-1 text-[12px] text-text2 font-semibold">离9分：{item.band9Gap.gapNote}</div>}
                  </>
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
