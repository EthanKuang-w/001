"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { TestPickerScreen } from "@/components/TestPickerScreen";
import { ResultsPanel } from "@/components/ResultsPanel";
import { LISTENING_ANSWERS, LISTENING_CATEGORIES } from "@/data/content";
import { useAppStore } from "@/store/app-store";
import { XP_PER_CORRECT_LISTENING } from "@/lib/scoring";
import type { CategoryDrill, WrongItem } from "@/types";

type Stage = "picker" | "exercise" | "results";
type SelectedTest = { book: number; num: number } | null;

const AUDIO_DURATION = 38;
const BLANK_NUMS = [1, 2, 3, 4, 5] as const;

export default function ListeningPage() {
  const router = useRouter();
  const isTestCompleted = useAppStore((s) => s.isTestCompleted);
  const markTestCompleted = useAppStore((s) => s.markTestCompleted);
  const addXP = useAppStore((s) => s.addXP);
  const markDoneToday = useAppStore((s) => s.markDoneToday);
  const isNeedExplainFlagged = useAppStore((s) => s.isNeedExplainFlagged);
  const toggleNeedExplain = useAppStore((s) => s.toggleNeedExplain);

  const [stage, setStage] = useState<Stage>("picker");
  const [selectedBook, setSelectedBook] = useState(21);
  const [selectedTest, setSelectedTest] = useState<SelectedTest>(null);

  const [label, setLabel] = useState("PART 4");
  const [currentTestKey, setCurrentTestKey] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({ 1: "", 2: "", 3: "", 4: "", 5: "" });
  const [submitted, setSubmitted] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioElapsed, setAudioElapsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [results, setResults] = useState<{ xp: number; correct: number; wrongItems: WrongItem[] }>({
    xp: 0,
    correct: 0,
    wrongItems: [],
  });

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  function stopAudio() {
    if (timerRef.current) clearInterval(timerRef.current);
    setAudioPlaying(false);
  }

  function toggleAudio() {
    if (audioPlaying) {
      stopAudio();
      return;
    }
    setAudioPlaying(true);
    timerRef.current = setInterval(() => {
      setAudioElapsed((prev) => {
        const next = prev + 1;
        if (next >= AUDIO_DURATION) {
          if (timerRef.current) clearInterval(timerRef.current);
          setAudioPlaying(false);
          return AUDIO_DURATION;
        }
        return next;
      });
    }, 1000);
  }

  function startSession(book: number | null, num: number | null, categoryLabel?: string) {
    stopAudio();
    const newLabel = categoryLabel ?? (book && num ? `Cambridge ${book} · Test ${num}` : "PART 4");
    setLabel(newLabel);
    setCurrentTestKey(book && num ? `${book}-${num}` : null);
    setAnswers({ 1: "", 2: "", 3: "", 4: "", 5: "" });
    setSubmitted(false);
    setAudioPlaying(false);
    setAudioElapsed(0);
    setStage("exercise");
  }

  function submit() {
    stopAudio();
    setSubmitted(true);
  }

  function finish() {
    const wrongItems: WrongItem[] = [];
    let correctCount = 0;
    BLANK_NUMS.forEach((n) => {
      const given = (answers[n] || "").trim().toLowerCase();
      if (given === LISTENING_ANSWERS[n]) {
        correctCount++;
      } else {
        wrongItems.push({
          given: answers[n] || "(blank)",
          correct: LISTENING_ANSWERS[n],
          skill: "listening",
          num: n,
          label: `听力 (${n})`,
          text: `第 ${n} 空`,
        });
      }
    });
    const xp = correctCount * XP_PER_CORRECT_LISTENING;
    if (currentTestKey) markTestCompleted("listening", currentTestKey);
    addXP(xp);
    markDoneToday("listening");
    setResults({ xp, correct: correctCount, wrongItems });
    setStage("results");
  }

  function onCategorySelect(cat: CategoryDrill) {
    startSession(null, null, cat.title);
  }

  if (stage === "results") {
    return (
      <ResultsPanel
        headline="Listening Done!"
        xp={results.xp}
        correct={results.correct}
        wrongItems={results.wrongItems}
        onRetry={() => startSession(null, null)}
      />
    );
  }

  if (stage === "exercise") {
    const remain = Math.max(0, AUDIO_DURATION - audioElapsed);
    const audioTimeLeft = `-0:${remain < 10 ? "0" + remain : remain}`;
    const audioPct = Math.round((audioElapsed / AUDIO_DURATION) * 100);

    return (
      <div className="max-w-[720px] mx-auto bg-white rounded-[20px] shadow-[0_3px_16px_rgba(16,24,43,0.08)] overflow-hidden">
        <div className="bg-ink py-4 px-6 flex items-center gap-3.5">
          <button
            onClick={() => router.push("/")}
            className="w-8 h-8 rounded-[10px] bg-white/[0.12] flex items-center justify-center text-sm text-white shrink-0"
          >
            ✕
          </button>
          <button
            onClick={toggleAudio}
            className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[15px] shrink-0"
          >
            {audioPlaying ? "⏸" : "▶️"}
          </button>
          <div className="flex-1 h-1.5 bg-white/20 rounded overflow-hidden">
            <div className="h-full bg-blue transition-[width] duration-1000 ease-linear" style={{ width: `${audioPct}%` }} />
          </div>
          <div className="text-white text-[12.5px] font-extrabold shrink-0">{audioTimeLeft}</div>
          <div className="bg-white/[0.14] text-white text-[11.5px] font-black py-1.5 px-2.5 rounded-lg shrink-0">
            {label}
          </div>
        </div>

        <div className="py-7 px-7 pb-5">
          <div className="text-lg font-black text-ink mb-1">Urban Wildlife Adaptation — Lecture Notes</div>
          <div className="text-[12.5px] text-muted1 font-bold mb-5">
            Complete the notes below. Write ONE WORD ONLY for each answer.
          </div>

          <div className="border border-border1 rounded-2xl p-5.5 leading-[2.5] text-[15.5px] text-text2">
            <ListeningBlankLine
              before="Study location: city parks in the"
              after="region"
              n={1}
              answers={answers}
              setAnswers={setAnswers}
              submitted={submitted}
              flagged={isNeedExplainFlagged("listening", 1)}
              onFlag={() => toggleNeedExplain("listening", 1, "听力 (1)", "第 1 空")}
            />
            <br />
            <ListeningBlankLine
              before="Main focus: how animals adapt to"
              after="environments"
              n={2}
              answers={answers}
              setAnswers={setAnswers}
              submitted={submitted}
              flagged={isNeedExplainFlagged("listening", 2)}
              onFlag={() => toggleNeedExplain("listening", 2, "听力 (2)", "第 2 空")}
            />
            <br />
            <ListeningBlankLine
              before="Researchers tracked movement using GPS"
              after=""
              n={3}
              answers={answers}
              setAnswers={setAnswers}
              submitted={submitted}
              flagged={isNeedExplainFlagged("listening", 3)}
              onFlag={() => toggleNeedExplain("listening", 3, "听力 (3)", "第 3 空")}
            />
            <br />
            <ListeningBlankLine
              before="Key finding: increased"
              after="diversity in green corridors"
              n={4}
              answers={answers}
              setAnswers={setAnswers}
              submitted={submitted}
              flagged={isNeedExplainFlagged("listening", 4)}
              onFlag={() => toggleNeedExplain("listening", 4, "听力 (4)", "第 4 空")}
            />
            <br />
            <ListeningBlankLine
              before="Next step: publish results in the"
              after="journal"
              n={5}
              answers={answers}
              setAnswers={setAnswers}
              submitted={submitted}
              flagged={isNeedExplainFlagged("listening", 5)}
              onFlag={() => toggleNeedExplain("listening", 5, "听力 (5)", "第 5 空")}
            />
          </div>
        </div>

        <div className="py-4 px-7 pb-7 border-t border-border2">
          {!submitted ? (
            <button
              onClick={submit}
              className="max-w-[240px] mx-auto block w-full bg-ink text-white text-center py-[17px] rounded-2xl font-black text-base shadow-elevated hover:bg-[#1c2b4a]"
            >
              SUBMIT
            </button>
          ) : (
            <button
              onClick={finish}
              className="max-w-[240px] mx-auto block w-full bg-green text-white text-center py-[17px] rounded-2xl font-black text-base shadow-[0_6px_16px_rgba(88,204,2,0.25)]"
            >
              SEE RESULTS
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <TestPickerScreen
      title="剑雅真题库"
      selectedBook={selectedBook}
      onSelectBook={(book) => {
        setSelectedBook(book);
        setSelectedTest(null);
      }}
      selectedTest={selectedTest}
      onToggleTest={(book, num) => {
        setSelectedTest((sel) => (sel && sel.book === book && sel.num === num ? null : { book, num }));
      }}
      isCompleted={(book, num) => isTestCompleted("listening", `${book}-${num}`)}
      notCompletedLabel="听力"
      accentColor="#4759f5"
      renderExpansion={(book, num) => (
        <>
          <button
            onClick={() => startSession(book, num, undefined)}
            className="bg-indigo text-white text-center py-2 rounded-lg text-xs font-extrabold"
          >
            轻松模式
          </button>
          <button
            onClick={() => startSession(book, num, undefined)}
            className="bg-white text-indigo border-[1.5px] border-indigo text-center py-2 rounded-lg text-xs font-extrabold"
          >
            仿真模式
          </button>
        </>
      )}
      categories={LISTENING_CATEGORIES}
      onSelectCategory={onCategorySelect}
    />
  );
}

function ListeningBlankLine({
  before,
  after,
  n,
  answers,
  setAnswers,
  submitted,
  flagged,
  onFlag,
}: {
  before: string;
  after: string;
  n: number;
  answers: Record<number, string>;
  setAnswers: (updater: (prev: Record<number, string>) => Record<number, string>) => void;
  submitted: boolean;
  flagged: boolean;
  onFlag: () => void;
}) {
  const given = (answers[n] || "").trim().toLowerCase();
  const isWrong = submitted && given !== LISTENING_ANSWERS[n];
  const border = !submitted ? "#d7dce6" : given === LISTENING_ANSWERS[n] ? "#58cc02" : "#ef4444";
  const bg = !submitted ? "#f4f5f9" : given === LISTENING_ANSWERS[n] ? "#eafbe8" : "#ffeef0";

  return (
    <span>
      {before}{" "}
      <input
        value={answers[n]}
        onChange={(e) => setAnswers((prev) => ({ ...prev, [n]: e.target.value }))}
        disabled={submitted}
        className="w-[120px] mx-1 py-1.5 px-2.5 rounded-lg font-extrabold text-center text-[14.5px] outline-none border-[1.5px]"
        style={{ borderColor: border, background: bg }}
      />{" "}
      {after ? `${after} ` : ""}
      <span className="text-muted1 font-extrabold">({n})</span>{" "}
      <button onClick={onFlag} title="标记需要老师讲解" style={{ opacity: flagged ? 1 : 0.25 }}>
        🚩
      </button>
      {isWrong && (
        <span className="text-red font-extrabold">
          {" "}
          → correct: <span className="text-green3">{LISTENING_ANSWERS[n]}</span>
        </span>
      )}
    </span>
  );
}
