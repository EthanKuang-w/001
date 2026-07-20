export type ReadingVocabularyEntry = {
  id: string;
  canonicalWord: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  definition: string;
  meanings: string[];
  englishContext: string | null;
  chineseContext: string | null;
};

export type ReadingSourceDay = {
  id: string;
  originalDay: number;
  title: string;
  category: string;
  chineseArticle: string[];
  englishArticle: string[];
  vocabulary: ReadingVocabularyEntry[];
};

export type ReadingStudyDay = { schemaVersion: 1; studyDay: number; sourceDays: ReadingSourceDay[] };

export type ReadingDaySummary = {
  studyDay: number;
  sourceDayStart: number;
  sourceDayEnd: number;
  titles: string[];
  categories: string[];
  vocabularyCount: number;
};

export type ReadingVocabularyIndex = {
  schemaVersion: 1;
  title: string;
  studyDayCount: number;
  sourceDayCount: number;
  vocabularyOccurrenceCount: number;
  uniqueWordCount: number;
  studyDays: ReadingDaySummary[];
};

export type ReadingResponse = {
  id: string;
  studyDay: number;
  sourceDayId: string;
  wordId: string;
  canonicalWord: string;
  word: string;
  response: "described" | "unknown";
  description: string | null;
  createdAt: string;
};

export type SessionProgress = {
  studyDay: number;
  sourceDayId: string;
  cardIndex: number;
  completed: boolean;
  pendingUnknownWordId: string | null;
  updatedAt: string;
};

export type ReadingProgressState = { schemaVersion: 1; sessions: Record<string, SessionProgress> };

