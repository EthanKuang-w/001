"use client";

import { TestPickerScreen } from "@/components/TestPickerScreen";
import { LISTENING_CATEGORIES } from "@/data/content";
import { useAppStore } from "@/store/app-store";
import type { SelectedListeningTest } from "../types";

type ListeningPickerProps = {
  selectedBook: number;
  selectedTest: SelectedListeningTest;
  onSelectBook: (book: number) => void;
  onToggleTest: (book: number, num: number) => void;
  onStartSession: (book: number | null, num: number | null, label?: string) => void;
};

export function ListeningPicker({
  selectedBook,
  selectedTest,
  onSelectBook,
  onToggleTest,
  onStartSession,
}: ListeningPickerProps) {
  const isTestCompleted = useAppStore((state) => state.isTestCompleted);

  return (
    <TestPickerScreen
      title="剑雅真题库"
      selectedBook={selectedBook}
      onSelectBook={onSelectBook}
      selectedTest={selectedTest}
      onToggleTest={onToggleTest}
      isCompleted={(book, num) => isTestCompleted("listening", `${book}-${num}`)}
      notCompletedLabel="听力"
      accentColor="#4759f5"
      renderExpansion={(book, num) => (
        <>
          <button
            onClick={() => onStartSession(book, num)}
            className="bg-indigo text-white text-center py-2 rounded-lg text-xs font-extrabold"
          >
            轻松模式
          </button>
          <button
            onClick={() => onStartSession(book, num)}
            className="bg-white text-indigo border-[1.5px] border-indigo text-center py-2 rounded-lg text-xs font-extrabold"
          >
            仿真模式
          </button>
        </>
      )}
      categories={LISTENING_CATEGORIES}
      onSelectCategory={(category) => onStartSession(null, null, category.title)}
    />
  );
}
