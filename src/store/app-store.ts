"use client";

// Cross-cutting app state, ported from the single-class state object in the
// design prototype (IELTS Study App.dc.html) into a small Zustand store.
//
// This cross-feature state is in-memory and resets on page reload. Reading
// vocabulary persistence is intentionally separate and uses localStorage.

import { create } from "zustand";
import {
  DEFAULT_WEEKLY_SCHEDULE,
  TEACHER_MESSAGES,
} from "@/data/content";
import type {
  NeedExplainItem,
  PracticeSkill,
  SkillKey,
  TeacherMessage,
} from "@/types";

type ScoringTab = "listening" | "reading" | "writing" | "speaking";

interface CompletedTests {
  listening: string[];
  reading: string[];
  writing: string[];
  speaking: string[];
}

interface AppState {
  dailyXP: number;
  dailyGoal: number;
  weeklySchedule: SkillKey[];
  targetBand: number;
  scoringTab: ScoringTab;
  messages: TeacherMessage[];
  needExplainItems: NeedExplainItem[];
  completedTests: CompletedTests;
  doneToday: Record<PracticeSkill, boolean>;

  addXP: (amount: number) => void;
  markDoneToday: (skill: PracticeSkill) => void;

  cycleScheduleDay: (dayIdx: number) => void;
  adjustTargetBand: (delta: number) => void;
  setScoringTab: (tab: ScoringTab) => void;

  updateMessageReply: (id: number, text: string) => void;
  submitMessageReply: (id: number) => void;
  markMessagesRead: () => void;

  isNeedExplainFlagged: (skill: PracticeSkill, num: number | string) => boolean;
  toggleNeedExplain: (skill: PracticeSkill, num: number | string, label: string, text: string) => void;

  isTestCompleted: (skill: keyof CompletedTests, testKey: string) => boolean;
  markTestCompleted: (skill: keyof CompletedTests, testKey: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  dailyXP: 40,
  dailyGoal: 100,
  weeklySchedule: [...DEFAULT_WEEKLY_SCHEDULE],
  targetBand: 7.0,
  scoringTab: "listening",
  messages: TEACHER_MESSAGES.map((m) => ({ ...m })),
  needExplainItems: [],
  completedTests: { listening: [], reading: [], writing: [], speaking: [] },
  doneToday: {
    vocab: false,
    typing: false,
    listening: false,
    reading: false,
    writing: false,
    speaking: false,
  },

  addXP: (amount) =>
    set((s) => ({ dailyXP: Math.min(s.dailyGoal, s.dailyXP + amount) })),

  markDoneToday: (skill) =>
    set((s) => ({ doneToday: { ...s.doneToday, [skill]: true } })),

  cycleScheduleDay: (dayIdx) =>
    set((s) => {
      const order: SkillKey[] = ["vocab", "typing", "listening", "reading", "writing", "speaking", "rest"];
      const arr = s.weeklySchedule.slice();
      const cur = order.indexOf(arr[dayIdx]);
      arr[dayIdx] = order[(cur + 1) % order.length];
      return { weeklySchedule: arr };
    }),

  adjustTargetBand: (delta) =>
    set((s) => ({ targetBand: Math.min(9, Math.max(5, Math.round((s.targetBand + delta) * 10) / 10)) })),

  setScoringTab: (tab) => set({ scoringTab: tab }),

  updateMessageReply: (id, text) =>
    set((s) => ({ messages: s.messages.map((m) => (m.id === id ? { ...m, reply: text } : m)) })),

  submitMessageReply: (id) =>
    set((s) => ({ messages: s.messages.map((m) => (m.id === id ? { ...m, status: "done" } : m)) })),

  markMessagesRead: () =>
    set((s) => ({ messages: s.messages.map((m) => ({ ...m, unread: false })) })),

  isNeedExplainFlagged: (skill, num) =>
    get().needExplainItems.some((it) => it.key === `${skill}-${num}`),

  toggleNeedExplain: (skill, num, label, text) =>
    set((s) => {
      const key = `${skill}-${num}`;
      const exists = s.needExplainItems.some((it) => it.key === key);
      if (exists) {
        return { needExplainItems: s.needExplainItems.filter((it) => it.key !== key) };
      }
      return {
        needExplainItems: [{ key, skill, num, label, text, date: "刚刚" }, ...s.needExplainItems],
      };
    }),

  isTestCompleted: (skill, testKey) => get().completedTests[skill].includes(testKey),

  markTestCompleted: (skill, testKey) =>
    set((s) => {
      if (s.completedTests[skill].includes(testKey)) return s;
      return {
        completedTests: {
          ...s.completedTests,
          [skill]: [...s.completedTests[skill], testKey],
        },
      };
    }),
}));
