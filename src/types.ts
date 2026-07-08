// Shared types for the IELTS study app.
// These mirror the state shapes described in the design handoff
// (see IELTS Study App.dc.html / README.md in the design-handoff folder).

export type SkillKey =
  | "vocab"
  | "typing"
  | "listening"
  | "reading"
  | "writing"
  | "speaking"
  | "rest";

export type PracticeSkill = Exclude<SkillKey, "rest">;

export interface VocabCard {
  word: string;
  topic: string;
  tagBg: string;
  tagColor: string;
  chinese: string;
  example: string;
}

export interface TypingWord {
  chinese: string;
  answer: string;
}

export interface ReadingQuestion {
  num: number;
  text: string;
  answer: "true" | "false" | "not given";
}

export interface CategoryDrill {
  title: string;
  subtitle: string;
  accent: string;
}

export interface TeacherMessage {
  id: number;
  teacher: string;
  date: string;
  kind: "assignment" | "feedback";
  text: string;
  status: "pending" | "done" | "read";
  unread: boolean;
  reply: string;
}

export interface NeedExplainItem {
  key: string;
  skill: PracticeSkill;
  num: number | string;
  label: string;
  text: string;
  date: string;
}

export interface WrongItem {
  given: string;
  correct: string;
  skill?: PracticeSkill;
  num?: number | string;
  label?: string;
  text?: string;
}

export interface ScoringDimension {
  name: string;
  desc: string;
}

export interface ScoringInfoEntry {
  label: string;
  type: "raw-score" | "criteria";
  note?: string;
  dimensions?: ScoringDimension[];
  estimate: number;
  tip: string;
}

export interface TopicMastery {
  name: string;
  mastery: number;
  color: string;
}

export interface ResultsContext {
  skill: PracticeSkill;
  headline: string;
  xp: number;
  correct: number;
  wrongItems: WrongItem[];
  isWriting: boolean;
}
