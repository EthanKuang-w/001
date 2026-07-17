"use client";

import type { Dispatch, SetStateAction } from "react";
import { LISTENING_ANSWERS } from "@/data/content";
import type { ListeningAnswers } from "../types";

type ListeningBlankLineProps = {
  before: string;
  after: string;
  num: number;
  answers: ListeningAnswers;
  setAnswers: Dispatch<SetStateAction<ListeningAnswers>>;
  submitted: boolean;
  flagged: boolean;
  onFlag: () => void;
};

export function ListeningBlankLine({
  before,
  after,
  num,
  answers,
  setAnswers,
  submitted,
  flagged,
  onFlag,
}: ListeningBlankLineProps) {
  const given = (answers[num] || "").trim().toLowerCase();
  const isCorrect = given === LISTENING_ANSWERS[num];
  const isWrong = submitted && !isCorrect;
  const borderColor = !submitted ? "#d7dce6" : isCorrect ? "#58cc02" : "#ef4444";
  const background = !submitted ? "#f4f5f9" : isCorrect ? "#eafbe8" : "#ffeef0";

  return (
    <span>
      {before}{" "}
      <input
        value={answers[num]}
        onChange={(event) =>
          setAnswers((previous) => ({ ...previous, [num]: event.target.value }))
        }
        disabled={submitted}
        className="w-[120px] mx-1 py-1.5 px-2.5 rounded-lg font-extrabold text-center text-[14.5px] outline-none border-[1.5px]"
        style={{ borderColor, background }}
      />{" "}
      {after ? `${after} ` : ""}
      <span className="text-muted1 font-extrabold">({num})</span>{" "}
      <button onClick={onFlag} title="标记需要老师讲解" style={{ opacity: flagged ? 1 : 0.25 }}>
        🚩
      </button>
      {isWrong && (
        <span className="text-red font-extrabold">
          {" "}
          → correct: <span className="text-green3">{LISTENING_ANSWERS[num]}</span>
        </span>
      )}
    </span>
  );
}
