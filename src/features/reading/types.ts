import type { Dispatch, SetStateAction } from "react";

export type ReadingStage = "picker" | "exercise" | "results";
export type SelectedReadingTest = { book: number; num: number } | null;
export type ReadingAnswers = Record<number, string>;
export type ReadingAnswerSetter = Dispatch<SetStateAction<ReadingAnswers>>;
