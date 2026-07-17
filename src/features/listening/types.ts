import type { WrongItem } from "@/types";

export type ListeningStage = "picker" | "exercise" | "results";

export type SelectedListeningTest = { book: number; num: number } | null;

export type ListeningAnswers = Record<number, string>;

export type ListeningResults = {
  xp: number;
  correct: number;
  wrongItems: WrongItem[];
};
