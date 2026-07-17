"use client";

import { READING_OPTIONS, READING_PASSAGE, READING_Q } from "@/data/content";
import type { ReadingAnswers, ReadingAnswerSetter } from "../types";

type ReadingExerciseProps = {
  sessionLabel: string;
  answers: ReadingAnswers;
  setAnswers: ReadingAnswerSetter;
  submitted: boolean;
  onSubmit: () => void;
  onFinish: () => void;
};

export function ReadingExercise({ sessionLabel, answers, setAnswers, submitted, onSubmit, onFinish }: ReadingExerciseProps) {
  return (
    <div className="max-w-[1040px] mx-auto bg-white rounded-md shadow-[0_3px_16px_rgba(16,24,43,0.1)] overflow-hidden border border-[#d9d9d9]">
      <div className="bg-examInk text-white min-h-[52px] px-4 sm:px-5 flex flex-wrap gap-3 items-center justify-between">
        <div className="font-black tracking-wider">IELTS</div>
        <div className="text-sm font-bold">{sessionLabel}</div>
      </div>
      <div className="bg-examGray1 border-b border-examGray2 px-4 py-3 text-[13px] font-bold text-[#333]">
        Read the passage and answer the questions.
      </div>
      <div className="flex flex-col lg:flex-row min-h-[620px]">
        <div className="flex-1 min-w-0 overflow-y-auto py-5.5 px-4 sm:px-6.5 lg:border-r-2 border-examGray2 text-[#1a1a1a] bg-white">
          <h2 className="text-xl font-bold mb-4">Coral Reefs</h2>
          <p className="leading-8 text-[16px]">{READING_PASSAGE}</p>
        </div>
        <div className="flex-1 min-w-0 overflow-y-auto py-5.5 px-4 sm:px-6.5 bg-examGray3">
          {READING_Q.map((question) => (
            <div key={question.num} className="bg-white border border-[#ddd] rounded-md p-4 mb-3">
              <div className="text-sm font-bold text-[#1a1a1a] mb-3">{question.num}. {question.text}</div>
              <div className="flex flex-col gap-2">
                {READING_OPTIONS.map((option) => (
                  <label key={option.value} className="flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="radio"
                      name={`q-${question.num}`}
                      value={option.value}
                      checked={answers[question.num] === option.value}
                      disabled={submitted}
                      onChange={() => setAnswers((previous) => ({ ...previous, [question.num]: option.value }))}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
              {submitted && <div className="mt-3 text-xs font-black text-muted2">Correct: {question.answer}</div>}
            </div>
          ))}
          <button
            onClick={submitted ? onFinish : onSubmit}
            className={`w-full text-white py-3.5 rounded-xl font-black ${submitted ? "bg-green" : "bg-ink"}`}
          >
            {submitted ? "SEE RESULTS" : "SUBMIT"}
          </button>
        </div>
      </div>
    </div>
  );
}
