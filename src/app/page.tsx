"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { RingChart } from "@/components/RingChart";
import { SCHEDULE_META, WEEKDAY_LABELS_CN } from "@/data/content";
import type { NeedExplainItem, SkillKey, TeacherMessage, TopicMastery, VocabCard } from "@/types";

type HomeSummary = {
  greetingLabel: string;
  daysUntilExam: number;
  examDateLabel: string;
  todayIdx: number;
  tasksCompletedToday: number;
  weeklySessions: number;
  topicsData: TopicMastery[];
  weeklySchedule: SkillKey[];
  messages: TeacherMessage[];
  needExplainItems: NeedExplainItem[];
  globalVocabMissed: VocabCard[];
  doneToday: Record<Exclude<SkillKey, "rest">, boolean>;
};

type ApiResponse<T> = { data: T };

export default function HomePage() {
  const [home, setHome] = useState<HomeSummary | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadHomeSummary() {
      try {
        const response = await fetch("/api/home", { cache: "no-store" });
        if (!response.ok) throw new Error(`Home API failed: ${response.status}`);
        const payload = (await response.json()) as ApiResponse<HomeSummary>;
        if (!cancelled) setHome(payload.data);
      } catch (error) {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : "Home API failed");
      }
    }
    loadHomeSummary();
    return () => {
      cancelled = true;
    };
  }, []);

  const latestMessages = useMemo(() => {
    if (!home) return [];
    const studentMessages = home.needExplainItems.map((it) => ({
      id: `ne-${it.key}`,
      teacher: "Me",
      date: it.date,
      text: `[${it.label}] I need teacher help: ${it.text}`,
    }));
    return [...studentMessages, ...home.messages];
  }, [home]);

  if (loadError) {
    return <div className="bg-white rounded-[18px] p-5 shadow-card text-sm font-bold text-red">Home failed: {loadError}</div>;
  }

  if (!home) {
    return <div className="text-sm font-extrabold text-muted1">Loading IELTS dashboard...</div>;
  }

  const latest = latestMessages[0];
  const unreadCount = home.messages.filter((m) => m.unread).length;

  return (
    <div>
      <div className="text-[13px] font-extrabold text-muted1 tracking-wide mb-0.5">{home.greetingLabel}</div>
      <div className="text-[28px] font-black text-ink mb-6">Let&apos;s study IELTS</div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-5">
        <div className="bg-ink rounded-2xl p-4.5">
          <div className="text-[22px] font-black text-white">{home.daysUntilExam} days</div>
          <div className="text-xs font-bold text-white/60 mt-0.5">Mock exam {home.examDateLabel}</div>
        </div>
        <div className="bg-white rounded-2xl p-4.5 shadow-card">
          <div className="text-[22px] font-black text-ink">{home.weeklySessions}</div>
          <div className="text-xs font-bold text-muted1 mt-0.5">Weekly sessions</div>
        </div>
      </div>

      <Link href="/progress" className="block bg-white rounded-[18px] py-5 px-5.5 shadow-card mb-6 border-2 border-transparent hover:border-[#cfe8ff] transition-colors">
        <div className="text-sm font-black text-ink mb-3.5">Weekly schedule</div>
        <div className="grid grid-cols-2 min-[520px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
          {WEEKDAY_LABELS_CN.map((label, i) => {
            const meta = SCHEDULE_META[home.weeklySchedule[i]];
            const isToday = i === home.todayIdx;
            return (
              <div
                key={label}
                className="min-w-0 flex flex-col items-center gap-1.5 py-2 px-1 rounded-xl"
                style={{ background: isToday ? "#fff7e0" : "transparent", border: isToday ? "2px solid #f5c542" : "2px solid transparent" }}
              >
                <div className="text-[10.5px] font-bold text-muted3">Day {label}</div>
                <div className="text-lg">{meta.icon}</div>
                <div className="text-[10.5px] font-extrabold text-muted2">{meta.label}</div>
              </div>
            );
          })}
        </div>
      </Link>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.4fr)_minmax(260px,1fr)] gap-5 items-start">
        <div className="min-w-0 flex flex-col gap-5">
          <div>
            <div className="text-base font-black text-ink mb-3.5">Vocabulary Mastery</div>
            <div className="grid grid-cols-1 min-[520px]:grid-cols-2 md:grid-cols-3 gap-4 pb-1.5">
              {home.topicsData.map((t) => (
                <div key={t.name} className="bg-white rounded-[18px] p-5 flex flex-col items-center gap-1.5 shadow-card min-w-0">
                  <RingChart mastery={t.mastery} color={t.color} />
                  <div className="-mt-[58px] text-lg font-black text-ink">{t.mastery}%</div>
                  <div className="mt-10 text-[13px] font-extrabold text-muted2 text-center">{t.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="min-w-0 flex flex-col gap-4">
          <Link href="/messages" className="block bg-white rounded-[18px] p-5 shadow-card border-2 border-transparent hover:border-[#cfe8ff] hover:-translate-y-0.5 transition-all">
            <div className="flex items-center gap-2 mb-2.5">
              <div className="text-sm font-black text-ink flex-1">Teacher messages</div>
              {unreadCount > 0 && <div className="bg-red text-white text-[11px] font-black py-0.5 px-2 rounded-[10px]">{unreadCount}</div>}
            </div>
            <div className="text-[12.5px] text-muted2 font-bold leading-relaxed mb-1">{latest ? `${latest.teacher} · ${latest.date}` : ""}</div>
            <div className="text-[13px] text-text2 font-semibold leading-snug">{latest ? latest.text : "No messages"}</div>
          </Link>

          <Link href="/scoring" className="block bg-white rounded-[18px] p-5 shadow-card border-2 border-transparent hover:border-[#cfe8ff] hover:-translate-y-0.5 transition-all">
            <div className="text-sm font-black text-ink mb-2">IELTS scoring</div>
            <div className="text-[12.5px] text-muted2 font-bold leading-relaxed">Review scoring dimensions and your target-band gap.</div>
          </Link>

          {home.globalVocabMissed.length > 0 ? (
            <Link href="/vocabulary?mode=review" className="block bg-white rounded-[18px] p-5 shadow-card border-2 border-transparent hover:border-[#ffd3d8] hover:-translate-y-0.5 transition-all">
              <div className="text-sm font-black text-ink mb-2">Review deck</div>
              <div className="text-[12.5px] text-muted2 font-bold">{home.globalVocabMissed.length} words to review</div>
            </Link>
          ) : (
            <div className="bg-white rounded-[18px] p-5 shadow-card opacity-75">
              <div className="text-sm font-black text-ink mb-2">Review deck</div>
              <div className="text-[12.5px] text-muted2 font-bold">All mastered for now</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}