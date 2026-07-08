"use client";

import { useAppStore } from "@/store/app-store";
import { RingChart } from "@/components/RingChart";
import { SCHEDULE_META, WEEKDAY_LABELS_CN, WEEKLY_SESSIONS_MOCK } from "@/data/content";
import { getScheduleTodayIndex } from "@/lib/date";

export default function ProgressPage() {
  const topicsData = useAppStore((s) => s.topicsData);
  const weeklySchedule = useAppStore((s) => s.weeklySchedule);
  const cycleScheduleDay = useAppStore((s) => s.cycleScheduleDay);
  const doneToday = useAppStore((s) => s.doneToday);

  const todayIdx = getScheduleTodayIndex();
  const tasksCompletedToday = Object.values(doneToday).filter(Boolean).length;
  const weeklySessions = WEEKLY_SESSIONS_MOCK + (tasksCompletedToday > 0 ? 1 : 0);
  const totalMastered = Math.round(topicsData.reduce((a, t) => a + t.mastery, 0) / topicsData.length);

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
          <div className="text-[30px] font-black text-ink">{totalMastered}%</div>
          <div className="text-[13px] font-bold text-muted1">Words mastered</div>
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

      <div className="grid grid-cols-1 min-[520px]:grid-cols-2 lg:grid-cols-4 gap-4">
        {topicsData.map((t) => (
          <div key={t.name} className="bg-white rounded-[18px] p-5.5 flex flex-col items-center gap-1.5 shadow-card min-w-0">
            <RingChart mastery={t.mastery} color={t.color} size={96} />
            <div className="-mt-16 text-[19px] font-black text-ink">{t.mastery}%</div>
            <div className="mt-11 text-[13.5px] font-extrabold text-muted2 text-center">{t.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}