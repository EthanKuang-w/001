"use client";

import { useAppStore } from "@/store/app-store";
import { SCHEDULE_META, WEEKDAY_LABELS_CN, WEEKLY_SESSIONS_MOCK } from "@/data/content";
import { getScheduleTodayIndex } from "@/lib/date";
import { useReadingVocabularyStore } from "@/features/vocabulary/useReadingVocabularyStore";

export function ProgressScreen() {
  const weeklySchedule = useAppStore((s) => s.weeklySchedule);
  const cycleScheduleDay = useAppStore((s) => s.cycleScheduleDay);
  const doneToday = useAppStore((s) => s.doneToday);

  const todayIdx = getScheduleTodayIndex();
  const tasksCompletedToday = Object.values(doneToday).filter(Boolean).length;
  const weeklySessions = WEEKLY_SESSIONS_MOCK + (tasksCompletedToday > 0 ? 1 : 0);
  const { progress, responses } = useReadingVocabularyStore();
  const completedSessions = Object.values(progress.sessions).filter((session) => session.completed).length;
  const completedDays = Array.from({ length: 20 }, (_, dayIndex) => {
    const studyDay = dayIndex + 1;
    return Object.values(progress.sessions).filter((session) => session.studyDay === studyDay && session.completed).length === 3;
  }).filter(Boolean).length;
  const described = responses.filter((response) => response.response === "described").length;
  const unknown = responses.filter((response) => response.response === "unknown").length;

  return (
    <div>
      <div className="text-[28px] font-black text-ink mb-1">Your Progress</div>
      <div className="text-sm text-muted1 font-bold mb-7">Keep going - you are building real IELTS vocabulary.</div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-7 max-w-[460px]">
        <div className="bg-white rounded-[18px] p-5.5 shadow-card">
          <div className="text-[30px] font-black text-ink">{weeklySessions}</div>
          <div className="text-[13px] font-bold text-muted1">Weekly sessions</div>
        </div>
        <div className="bg-white rounded-[18px] p-5.5 shadow-card">
          <div className="text-[30px] font-black text-ink">{completedDays}/20</div>
          <div className="text-[13px] font-bold text-muted1">Reading-vocabulary days</div>
        </div>
      </div>

      <div className="mb-7">
        <div className="text-base font-black text-ink mb-1.5">Weekly schedule</div>
        <div className="text-[12.5px] text-muted1 font-bold mb-3.5">Tap a day to cycle its task type.</div>
        <div className="grid grid-cols-2 min-[520px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {WEEKDAY_LABELS_CN.map((label, i) => {
            const meta = SCHEDULE_META[weeklySchedule[i]];
            const isToday = i === todayIdx;
            return (
              <button
                key={label}
                onClick={() => cycleScheduleDay(i)}
                className="rounded-2xl py-4 px-2 text-center flex flex-col items-center gap-1.5 hover:-translate-y-0.5 transition-transform"
                style={{ background: isToday ? "#fff7e0" : "#fff", border: isToday ? "2px solid #f5c542" : "2px solid #eef0f5" }}
              >
                <div className="text-xs font-extrabold text-muted1">Day {label}</div>
                <div className="text-[22px]">{meta.icon}</div>
                <div className="text-[12.5px] font-extrabold text-ink">{meta.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-3 text-base font-black text-ink">Reading vocabulary activity</div>
      <div className="grid grid-cols-1 min-[520px]:grid-cols-3 gap-4">
        {[["Sessions completed", `${completedSessions}/60`], ["Descriptions saved", described], ["Marked unknown", unknown]].map(([label, value]) => (
          <div key={label} className="bg-white rounded-[18px] p-5.5 shadow-card min-w-0">
            <div className="text-[26px] font-black text-ink">{value}</div>
            <div className="text-[13px] font-bold text-muted1">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
