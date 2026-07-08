"use client";

import type { ReactNode } from "react";
import { CAMBRIDGE_BOOKS_LIST } from "@/data/content";

interface SelectedTest {
  book: number;
  num: number;
}

interface BookTestGridProps {
  selectedBook: number;
  onSelectBook: (book: number) => void;
  selectedTest: SelectedTest | null;
  onToggleTest: (book: number, num: number) => void;
  isCompleted: (book: number, num: number) => boolean;
  notCompletedLabel: string;
  accentColor: string;
  renderExpansion: (book: number, num: number) => ReactNode;
}

// Shared "剑桥雅思分册 -> Test -> (mode/passage/task)" picker pattern used
// by Listening, Reading and Writing test pickers in the design handoff.
export function BookTestGrid({
  selectedBook,
  onSelectBook,
  selectedTest,
  onToggleTest,
  isCompleted,
  notCompletedLabel,
  accentColor,
  renderExpansion,
}: BookTestGridProps) {
  return (
    <>
      <div className="text-[13px] font-black text-muted1 tracking-wide mb-2.5">选择剑桥雅思分册</div>
      <div className="flex gap-2 overflow-x-auto pb-2.5 mb-5.5">
        {CAMBRIDGE_BOOKS_LIST.map((book) => {
          const isSelected = selectedBook === book;
          return (
            <button
              key={book}
              onClick={() => onSelectBook(book)}
              className="shrink-0 min-w-[52px] text-center py-2.5 px-1.5 rounded-xl font-black text-[13.5px] border-2"
              style={{
                background: isSelected ? accentColor : "#fff",
                color: isSelected ? "#fff" : "#10182b",
                borderColor: isSelected ? accentColor : "#e3e7f0",
              }}
            >
              C{book}
            </button>
          );
        })}
      </div>

      <div className="text-[13px] font-black text-muted1 tracking-wide mb-2.5">
        Cambridge {selectedBook} · 选择 Test
      </div>
      <div className="grid grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((num) => {
          const isSelected = !!selectedTest && selectedTest.book === selectedBook && selectedTest.num === num;
          const completed = isCompleted(selectedBook, num);
          return (
            <div
              key={num}
              className="rounded-2xl overflow-hidden shadow-card bg-white"
              style={{ border: isSelected ? `2px solid ${accentColor}` : "1px solid #eef0f5" }}
            >
              <button onClick={() => onToggleTest(selectedBook, num)} className="w-full pt-5 px-2.5 pb-3.5 text-center">
                <div className="text-base font-black text-ink mb-1.5">Test {num}</div>
                {completed ? (
                  <div className="inline-block bg-greenBg2 text-[#2fa832] text-[10.5px] font-extrabold py-0.5 px-2 rounded-md">
                    已完成
                  </div>
                ) : (
                  <div className="text-[11px] text-muted3 font-bold">{notCompletedLabel}</div>
                )}
              </button>
              {isSelected && <div className="flex flex-col gap-1.5 px-3 pb-3.5">{renderExpansion(selectedBook, num)}</div>}
            </div>
          );
        })}
      </div>
    </>
  );
}
