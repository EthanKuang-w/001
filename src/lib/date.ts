import { EXAM_DATE_STR } from "@/data/content";

export function getTodayMidnight(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getDaysUntilExam(): number {
  const examDate = new Date(`${EXAM_DATE_STR}T00:00:00`);
  const today = getTodayMidnight();
  return Math.max(0, Math.ceil((examDate.getTime() - today.getTime()) / 86400000));
}

export function getExamDateLabel(): string {
  const examDate = new Date(`${EXAM_DATE_STR}T00:00:00`);
  return examDate.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function getTodayDateStr(): string {
  return new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

// Monday = 0 ... Sunday = 6, matching WEEKDAY_LABELS_CN order (一..日).
export function getScheduleTodayIndex(): number {
  return (getTodayMidnight().getDay() + 6) % 7;
}

export function formatCountdown(totalSeconds: number): string {
  const min = Math.floor(totalSeconds / 60);
  const sec = totalSeconds % 60;
  return `${min}:${sec < 10 ? "0" + sec : sec}`;
}
