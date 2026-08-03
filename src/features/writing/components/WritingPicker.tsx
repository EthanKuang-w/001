"use client";

import { useRouter } from "next/navigation";
import { TestPickerScreen } from "@/components/TestPickerScreen";
import { WRITING_CATEGORIES } from "@/data/content";
import { useAppStore } from "@/store/app-store";
import type { SelectedWritingTest, WritingTaskNumber } from "../types";

type WritingPickerProps = {
  selectedBook: number;
  selectedTest: SelectedWritingTest;
  onSelectBook: (book: number) => void;
  onToggleTest: (book: number, num: number) => void;
  onStartSession: (label: string, task: WritingTaskNumber, testKey: string | null) => void;
};

export function WritingPicker({ selectedBook, selectedTest, onSelectBook, onToggleTest, onStartSession }: WritingPickerProps) {
  const router = useRouter();
  const isTestCompleted = useAppStore((state) => state.isTestCompleted);

  return (
    <TestPickerScreen
      title="剑雅真题库 · 写作"
      headerSlot={
        <button
          onClick={() => router.push("/writing/rewrite")}
          className="w-full text-left bg-gradient-to-r from-[#8b5cf6] to-[#6d3fc7] text-white rounded-2xl p-4.5 mb-5 shadow-elevated flex items-center gap-3.5"
        >
          <span className="text-[26px]">✍️</span>
          <span className="flex-1">
            <span className="block font-black text-[15px]">改写训练 · 一个观点，多种表达</span>
            <span className="block text-[12.5px] font-semibold opacity-90 mt-0.5">练句式多样性，不用背语法术语</span>
          </span>
          <span className="text-[20px]">→</span>
        </button>
      }
      selectedBook={selectedBook}
      onSelectBook={onSelectBook}
      selectedTest={selectedTest}
      onToggleTest={onToggleTest}
      isCompleted={(book, num) => [1, 2].every((task) => isTestCompleted("writing", `${book}-${num}-${task}`))}
      notCompletedLabel="Task 1 + 2"
      accentColor="#8b5cf6"
      renderExpansion={(book, num) => (
        <>
          <button onClick={() => onStartSession(`Cambridge ${book} · Test ${num} · Task 1`, 1, `${book}-${num}-1`)} className="bg-purple text-white text-center py-2 rounded-lg text-xs font-extrabold">
            Task 1
          </button>
          <button onClick={() => onStartSession(`Cambridge ${book} · Test ${num} · Task 2`, 2, `${book}-${num}-2`)} className="bg-white text-purple border-[1.5px] border-purple text-center py-2 rounded-lg text-xs font-extrabold">
            Task 2
          </button>
        </>
      )}
      categories={WRITING_CATEGORIES}
      onSelectCategory={(category) => onStartSession(category.title, category.taskNum, null)}
    />
  );
}
