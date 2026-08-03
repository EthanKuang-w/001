"use client";

import type { ReactNode } from "react";
import { CloseHeader } from "./CloseHeader";
import { BookTestGrid } from "./BookTestGrid";
import { CategoryDrillsGrid } from "./CategoryDrillsGrid";
import type { CategoryDrill } from "@/types";

interface SelectedTest {
  book: number;
  num: number;
}

interface TestPickerScreenProps<T extends CategoryDrill> {
  title: string;
  headerSlot?: ReactNode;
  selectedBook: number;
  onSelectBook: (book: number) => void;
  selectedTest: SelectedTest | null;
  onToggleTest: (book: number, num: number) => void;
  isCompleted: (book: number, num: number) => boolean;
  notCompletedLabel: string;
  accentColor: string;
  renderExpansion: (book: number, num: number) => ReactNode;
  categories: T[];
  onSelectCategory: (category: T, index: number) => void;
}

// Shared "剑雅真题库" picker shell used by Listening/Reading/Writing.
// The three skills only differ in accent color, labels, and what the
// expanded test card + category drill click actually start — everything
// else (header, book chips, test grid, category grid layout) is identical,
// so it lives here once instead of being copy-pasted per skill.
//
// Generic over T so a skill whose category data carries extra fields (e.g.
// Writing's taskNum) gets that field back in onSelectCategory typed,
// without a cast at the call site.
export function TestPickerScreen<T extends CategoryDrill>({
  title,
  headerSlot,
  selectedBook,
  onSelectBook,
  selectedTest,
  onToggleTest,
  isCompleted,
  notCompletedLabel,
  accentColor,
  renderExpansion,
  categories,
  onSelectCategory,
}: TestPickerScreenProps<T>) {
  return (
    <div className="max-w-[900px] mx-auto">
      <CloseHeader title={title} />

      {headerSlot}

      <BookTestGrid
        selectedBook={selectedBook}
        onSelectBook={onSelectBook}
        selectedTest={selectedTest}
        onToggleTest={onToggleTest}
        isCompleted={isCompleted}
        notCompletedLabel={notCompletedLabel}
        accentColor={accentColor}
        renderExpansion={renderExpansion}
      />

      <CategoryDrillsGrid categories={categories} onSelect={onSelectCategory} />
    </div>
  );
}
