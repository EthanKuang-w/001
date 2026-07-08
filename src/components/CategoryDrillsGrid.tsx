"use client";

import type { CategoryDrill } from "@/types";

interface CategoryDrillsGridProps<T extends CategoryDrill> {
  categories: T[];
  onSelect: (category: T, index: number) => void;
}

// Generic over T so callers whose category data carries extra fields (e.g.
// Writing's taskNum) get that field back in onSelect without a cast.
export function CategoryDrillsGrid<T extends CategoryDrill>({ categories, onSelect }: CategoryDrillsGridProps<T>) {
  return (
    <div className="mt-8">
      <div className="text-[13px] font-black text-muted1 tracking-wide mb-2.5">鍒嗙被璁粌</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {categories.map((cat, i) => (
          <button
            key={cat.title}
            onClick={() => onSelect(cat, i)}
            className="bg-white rounded-2xl py-4 px-4.5 shadow-card text-left transition-transform hover:-translate-y-0.5 hover:shadow-lg"
            style={{ borderLeft: `3px solid ${cat.accent}` }}
          >
            <div className="font-extrabold text-ink text-sm">{cat.title}</div>
            <div className="text-xs text-muted1 font-bold mt-1">{cat.subtitle}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
