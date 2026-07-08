import { DEFAULT_WEEKLY_SCHEDULE, INITIAL_TOPICS_DATA, TEACHER_MESSAGES, WEEKLY_SESSIONS_MOCK } from "@/data/content";
import { getDaysUntilExam, getExamDateLabel, getScheduleTodayIndex } from "@/lib/date";

function getGreetingLabel(date = new Date()): string {
  const hour = date.getHours();

  if (hour >= 5 && hour < 12) return "GOOD MORNING";
  if (hour >= 12 && hour < 18) return "GOOD AFTERNOON";
  return "GOOD EVENING";
}

export async function getHomeSummary() {
  const doneToday = {
    vocab: false,
    typing: false,
    listening: false,
    reading: false,
    writing: false,
    speaking: false,
  };
  const tasksCompletedToday = Object.values(doneToday).filter(Boolean).length;

  return {
    greetingLabel: getGreetingLabel(),
    daysUntilExam: getDaysUntilExam(),
    examDateLabel: getExamDateLabel(),
    todayIdx: getScheduleTodayIndex(),
    tasksCompletedToday,
    weeklySessions: WEEKLY_SESSIONS_MOCK + (tasksCompletedToday > 0 ? 1 : 0),
    topicsData: INITIAL_TOPICS_DATA,
    weeklySchedule: DEFAULT_WEEKLY_SCHEDULE,
    messages: TEACHER_MESSAGES,
    needExplainItems: [],
    globalVocabMissed: [],
    doneToday,
  };
}