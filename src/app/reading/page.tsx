"use client";

import { useState } from "react";
import { TestPickerScreen } from "@/components/TestPickerScreen";
import { ResultsPanel } from "@/components/ResultsPanel";
import { READING_CATEGORIES, READING_OPTIONS, READING_PASSAGE, READING_Q } from "@/data/content";
import { XP_PER_CORRECT_READING } from "@/lib/scoring";
import { useAppStore } from "@/store/app-store";
import type { WrongItem } from "@/types";

type Stage = "picker" | "exercise" | "results";
type SelectedTest = { book: number; num: number } | null;

export default function ReadingPage() {
  const isTestCompleted = useAppStore((s) => s.isTestCompleted);
  const markTestCompleted = useAppStore((s) => s.markTestCompleted);
  const addXP = useAppStore((s) => s.addXP);
  const markDoneToday = useAppStore((s) => s.markDoneToday);
  const [stage, setStage] = useState<Stage>("picker");
  const [selectedBook, setSelectedBook] = useState(21);
  const [selectedTest, setSelectedTest] = useState<SelectedTest>(null);
  const [sessionLabel, setSessionLabel] = useState("Reading Passage 3");
  const [currentTestKey, setCurrentTestKey] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState<{ xp: number; correct: number; wrongItems: WrongItem[] }>({ xp: 0, correct: 0, wrongItems: [] });

  function startSession(label: string, testKey?: string) {
    setSessionLabel(label);
    setCurrentTestKey(testKey ?? null);
    setAnswers({});
    setSubmitted(false);
    setStage("exercise");
  }

  function submitReading() {
    setSubmitted(true);
  }

  function finishReading() {
    let correct = 0;
    const wrongItems: WrongItem[] = [];
    for (const q of READING_Q) {
      const given = answers[q.num] || "";
      if (given === q.answer) correct += 1;
      else wrongItems.push({ given: given || "blank", correct: q.answer, skill: "reading", num: q.num, label: `Q${q.num}`, text: q.text });
    }
    const xp = correct * XP_PER_CORRECT_READING;
    setResults({ xp, correct, wrongItems });
    addXP(xp);
    markDoneToday("reading");
    if (currentTestKey) markTestCompleted("reading", currentTestKey);
    setStage("results");
  }

  if (stage === "results") {
    return <ResultsPanel headline="Reading Done!" xp={results.xp} correct={results.correct} wrongItems={results.wrongItems} onRetry={() => startSession(sessionLabel, currentTestKey ?? undefined)} />;
  }

  if (stage === "exercise") {
    return (
      <div className="max-w-[1040px] mx-auto bg-white rounded-md shadow-[0_3px_16px_rgba(16,24,43,0.1)] overflow-hidden border border-[#d9d9d9]">
        <div className="bg-examInk text-white min-h-[52px] px-4 sm:px-5 flex flex-wrap gap-3 items-center justify-between">
          <div className="font-black tracking-wider">IELTS</div>
          <div className="text-sm font-bold">{sessionLabel}</div>
        </div>
        <div className="bg-examGray1 border-b border-examGray2 px-4 py-3 text-[13px] font-bold text-[#333]">Read the passage and answer the questions.</div>
        <div className="flex flex-col lg:flex-row min-h-[620px]">
          <div className="flex-1 min-w-0 overflow-y-auto py-5.5 px-4 sm:px-6.5 lg:border-r-2 border-examGray2 text-[#1a1a1a] bg-white">
            <h2 className="text-xl font-bold mb-4">Coral Reefs</h2>
            <p className="leading-8 text-[16px]">{READING_PASSAGE}</p>
          </div>
          <div className="flex-1 min-w-0 overflow-y-auto py-5.5 px-4 sm:px-6.5 bg-examGray3">
            {READING_Q.map((q) => (
              <div key={q.num} className="bg-white border border-[#ddd] rounded-md p-4 mb-3">
                <div className="text-sm font-bold text-[#1a1a1a] mb-3">{q.num}. {q.text}</div>
                <div className="flex flex-col gap-2">
                  {READING_OPTIONS.map((option) => (
                    <label key={option.value} className="flex items-center gap-2 text-sm font-semibold">
                      <input type="radio" name={`q-${q.num}`} value={option.value} checked={answers[q.num] === option.value} disabled={submitted} onChange={() => setAnswers((prev) => ({ ...prev, [q.num]: option.value }))} />
                      {option.label}
                    </label>
                  ))}
                </div>
                {submitted && <div className="mt-3 text-xs font-black text-muted2">Correct: {q.answer}</div>}
              </div>
            ))}
            {!submitted ? (
              <button onClick={submitReading} className="w-full bg-ink text-white py-3.5 rounded-xl font-black">SUBMIT</button>
            ) : (
              <button onClick={finishReading} className="w-full bg-green text-white py-3.5 rounded-xl font-black">SEE RESULTS</button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <TestPickerScreen
      title="Reading - Cambridge Practice"
      selectedBook={selectedBook}
      onSelectBook={(book) => { setSelectedBook(book); setSelectedTest(null); }}
      selectedTest={selectedTest}
      onToggleTest={(book, num) => setSelectedTest((sel) => (sel && sel.book === book && sel.num === num ? null : { book, num }))}
      isCompleted={(book, num) => [1, 2, 3].every((p) => isTestCompleted("reading", `${book}-${num}-${p}`))}
      notCompletedLabel="3 passages"
      accentColor="#22c55e"
      renderExpansion={(book, num) => (
        <>
          {[1, 2, 3].map((p) => (
            <button key={p} onClick={() => startSession(`Cambridge ${book} - Test ${num} - Passage ${p}`, `${book}-${num}-${p}`)} className="bg-green2 text-white text-center py-2 rounded-lg text-xs font-extrabold">Passage {p}</button>
          ))}
        </>
      )}
      categories={READING_CATEGORIES}
      onSelectCategory={(cat) => startSession(cat.title)}
    />
  );
}