"use client";

import { TestPickerScreen } from "@/components/TestPickerScreen";
import { READING_CATEGORIES } from "@/data/content";
import { useAppStore } from "@/store/app-store";
import type { SelectedReadingTest } from "../types";

type ReadingPickerProps = {
  selectedBook: number;
  selectedTest: SelectedReadingTest;
  onSelectBook: (book: number) => void;
  onToggleTest: (book: number, num: number) => void;
  onStartSession: (label: string, testKey?: string) => void;
};

export function ReadingPicker({ selectedBook, selectedTest, onSelectBook, onToggleTest, onStartSession }: ReadingPickerProps) {
  const isTestCompleted = useAppStore((state) => state.isTestCompleted);

  return (
    <TestPickerScreen
      title="Reading - Cambridge Practice"
      selectedBook={selectedBook}
      onSelectBook={onSelectBook}
      selectedTest={selectedTest}
      onToggleTest={onToggleTest}
      isCompleted={(book, num) => [1, 2, 3].every((passage) => isTestCompleted("reading", `${book}-${num}-${passage}`))}
      notCompletedLabel="3 passages"
      accentColor="#22c55e"
      renderExpansion={(book, num) => (
        <>
          {[1, 2, 3].map((passage) => (
            <button
              key={passage}
              onClick={() => onStartSession(`Cambridge ${book} - Test ${num} - Passage ${passage}`, `${book}-${num}-${passage}`)}
              className="bg-green2 text-white text-center py-2 rounded-lg text-xs font-extrabold"
            >
              Passage {passage}
            </button>
          ))}
        </>
      )}
      categories={READING_CATEGORIES}
      onSelectCategory={(category) => onStartSession(category.title)}
    />
  );
}
