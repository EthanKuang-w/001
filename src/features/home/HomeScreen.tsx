"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SCHEDULE_META, WEEKDAY_LABELS_CN } from "@/data/content";
import type { NeedExplainItem, SkillKey, TeacherMessage } from "@/types";
import { useReadingVocabularyStore } from "@/features/vocabulary/useReadingVocabularyStore";

type HomeSummary = {
  greetingLabel: string;
  daysUntilExam: number;
  examDateLabel: string;
  todayIdx: number;
  tasksCompletedToday: number;
  weeklySessions: number;
  weeklySchedule: SkillKey[];
  messages: TeacherMessage[];
  needExplainItems: NeedExplainItem[];
  doneToday: Record<Exclude<SkillKey, "rest">, boolean>;
};

type ApiResponse<T> = { data: T };

export function HomeScreen() {
  const [home, setHome] = useState<HomeSummary | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { progress: readingProgress, responses: readingResponses } = useReadingVocabularyStore();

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
  const completedReadingSessions = Object.values(readingProgress.sessions).filter((session) => session.completed).length;
  const completedReadingDays = Array.from({ length: 20 }, (_, dayIndex) =>
    Object.values(readingProgress.sessions).filter((session) => session.studyDay === dayIndex + 1 && session.completed).length === 3
  ).filter(Boolean).length;
  const describedWords = readingResponses.filter((response) => response.response === "described").length;
  const unknownWords = readingResponses.filter((response) => response.response === "unknown").length;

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
            <div className="text-base font-black text-ink mb-3.5">Reading Vocabulary · 20-Day Course</div>
            <Link href="/vocabulary" className="block rounded-[22px] bg-white p-5 shadow-card border-2 border-transparent hover:border-[#ded3ff] transition-colors">
              <div className="flex items-center justify-between gap-3"><div><div className="text-xl font-black text-ink">Day {Math.min(completedReadingDays + 1, 20)} of 20</div><div className="mt-1 text-xs font-bold text-muted1">Three passage-based recognition sessions per day</div></div><div className="rounded-xl bg-[#eee8ff] px-3 py-2 text-sm font-black text-purple">Continue →</div></div>
              <div className="my-5 h-3 overflow-hidden rounded-full bg-[#e9ecf3]"><div className="h-full rounded-full bg-purple" style={{ width: `${completedReadingSessions / 60 * 100}%` }} /></div>
              <div className="grid grid-cols-3 gap-3 text-center"><div><div className="text-lg font-black text-ink">{completedReadingSessions}/60</div><div className="text-[11px] font-bold text-muted1">Sessions</div></div><div><div className="text-lg font-black text-green2">{describedWords}</div><div className="text-[11px] font-bold text-muted1">Descriptions</div></div><div><div className="text-lg font-black text-red">{unknownWords}</div><div className="text-[11px] font-bold text-muted1">Unknown</div></div></div>
            </Link>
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

          <Link href="/vocabulary" className="block bg-white rounded-[18px] p-5 shadow-card border-2 border-transparent hover:border-[#ded3ff] hover:-translate-y-0.5 transition-all">
            <div className="text-sm font-black text-ink mb-2">Recognition notes</div>
            <div className="text-[12.5px] text-muted2 font-bold">{readingResponses.length ? `${readingResponses.length} saved responses` : "Descriptions and unknown words will appear here"}</div>
          </Link>
        </div>
      </div>
    </div>
  );
}
