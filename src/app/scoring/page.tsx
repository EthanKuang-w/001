"use client";

import { CloseHeader } from "@/components/CloseHeader";
import { SCORING_INFO } from "@/data/content";
import { useAppStore } from "@/store/app-store";

const TABS = ["listening", "reading", "writing", "speaking"] as const;

export default function ScoringPage() {
  const targetBand = useAppStore((s) => s.targetBand);
  const adjustTargetBand = useAppStore((s) => s.adjustTargetBand);
  const scoringTab = useAppStore((s) => s.scoringTab);
  const setScoringTab = useAppStore((s) => s.setScoringTab);

  const current = SCORING_INFO[scoringTab];
  const gap = Math.round((targetBand - current.estimate) * 10) / 10;
  const gapText = gap <= 0 ? "已达标" : `还差 ${gap} 分`;
  const gapBg = gap <= 0 ? "#e7f9e5" : "#fff7e0";
  const gapColor = gap <= 0 ? "#2fa832" : "#b5760a";

  return (
    <div className="max-w-[720px] mx-auto">
      <CloseHeader title="雅思评分标准 & 差距分析" />

      <div className="bg-white rounded-2xl py-4 px-5 shadow-card flex items-center gap-3.5 mb-5">
        <div className="text-[13px] font-extrabold text-muted2 flex-1">目标总分</div>
        <button
          onClick={() => adjustTargetBand(-0.5)}
          className="w-8 h-8 rounded-[10px] bg-page flex items-center justify-center font-black"
        >
          –
        </button>
        <div className="text-lg font-black text-ink min-w-[36px] text-center">{targetBand.toFixed(1)}</div>
        <button
          onClick={() => adjustTargetBand(0.5)}
          className="w-8 h-8 rounded-[10px] bg-page flex items-center justify-center font-black"
        >
          +
        </button>
      </div>

      <div className="flex gap-2 mb-5">
        {TABS.map((tab) => {
          const isActive = scoringTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setScoringTab(tab)}
              className="flex-1 text-center py-2.5 rounded-xl font-extrabold text-[13.5px]"
              style={{ background: isActive ? "#10182b" : "#eef1f6", color: isActive ? "#fff" : "#5b6478" }}
            >
              {SCORING_INFO[tab].label}
            </button>
          );
        })}
      </div>

      <div className="bg-white rounded-[18px] p-5.5 shadow-card mb-5">
        {current.type === "raw-score" ? (
          <div className="text-[13.5px] text-text2 font-semibold leading-relaxed">{current.note}</div>
        ) : (
          current.dimensions?.map((dim) => (
            <div key={dim.name} className="mb-3.5">
              <div className="font-extrabold text-ink text-[13.5px] mb-1">{dim.name}</div>
              <div className="text-[13px] text-muted2 font-semibold leading-relaxed">{dim.desc}</div>
            </div>
          ))
        )}
      </div>

      <div className="bg-white rounded-[18px] p-5.5 shadow-card">
        <div className="text-[13px] font-black text-muted1 mb-3.5">差距分析（基于练习表现的粗略估算）</div>
        <div className="flex items-center gap-5 mb-4">
          <div className="flex-1 text-center">
            <div className="text-[30px] font-black text-ink">{current.estimate}</div>
            <div className="text-xs font-bold text-muted1 mt-0.5">预估分</div>
          </div>
          <div className="text-xl text-[#c3c9d6]">→</div>
          <div className="flex-1 text-center">
            <div className="text-[30px] font-black text-ink">{targetBand.toFixed(1)}</div>
            <div className="text-xs font-bold text-muted1 mt-0.5">目标分</div>
          </div>
          <div className="flex-1 text-center">
            <div
              className="inline-block py-1.5 px-3.5 rounded-xl font-black text-sm"
              style={{ background: gapBg, color: gapColor }}
            >
              {gapText}
            </div>
          </div>
        </div>
        <div className="text-[13.5px] text-text2 font-semibold leading-relaxed bg-[#f7f8fb] rounded-xl p-3.5">
          {current.tip}
        </div>
      </div>
    </div>
  );
}
