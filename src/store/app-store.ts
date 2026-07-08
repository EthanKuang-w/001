"use client";

// Cross-cutting app state, ported from the single-class state object in the
// design prototype (IELTS Study App.dc.html) into a small Zustand store.
//
// IMPORTANT: this is in-memory only and resets on page reload, exactly like
// the original prototype. The README explicitly flags this as a known gap —
// see BACKEND_PLAN.md for the real persistence layer (accounts + DB) that
// should eventually replace this store's internals. The action names here
// are written so that swapping the body of each action for an API call
// later is a small, local change — components should not need to change.

import { create } from "zustand";
import {
  DEFAULT_WEEKLY_SCHEDULE,
  INITIAL_TOPICS_DATA,
  TEACHER_MESSAGES,
} from "@/data/content";
import type {
  NeedExplainItem,
  PracticeSkill,
  SkillKey,
  TeacherMessage,
  TopicMastery,
  VocabCard,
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
  topicsData: TopicMastery[];
  globalVocabMissed: VocabCard[];
  weeklySchedule: SkillKey[];
  targetBand: number;
  scoringTab: ScoringTab;
  messages: TeacherMessage[];
  needExplainItems: NeedExplainItem[];
  completedTests: CompletedTests;
  doneToday: Record<PracticeSkill, boolean>;

  addXP: (amount: number) => void;
  markDoneToday: (skill: PracticeSkill) => void;

  addVocabMissed: (card: VocabCard) => void;
  removeVocabMissed: (word: string) => void;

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
  topicsData: INITIAL_TOPICS_DATA,
  globalVocabMissed: [],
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

  addVocabMissed: (card) =>
    set((s) =>
      s.globalVocabMissed.some((c) => c.word === card.word)
        ? s
        : { globalVocabMissed: [...s.globalVocabMissed, card] }
    ),

  removeVocabMissed: (word) =>
    set((s) => ({ globalVocabMissed: s.globalVocabMissed.filter((c) => c.word !== word) })),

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
