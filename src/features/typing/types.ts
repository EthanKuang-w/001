export type VocabularyEntry = {
  id: string;
  word: string;
  gloss: string;
  tier: 1 | 2;
  topics: string[];
};

export type TrainingMode = "dictation" | "meaning";

export type VocabularyAttempt = {
  wordId: string;
  word: string;
  given: string;
  expected: string;
  correct: boolean;
};

export type ModeProgress = {
  index: number;
  attempts: VocabularyAttempt[];
  completed: boolean;
  pendingAttempt?: VocabularyAttempt;
};

export type DailyVocabularyProgress = {
  date: string;
  dictation: ModeProgress;
  meaning: ModeProgress;
};
