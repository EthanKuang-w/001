"use client";

import { useRouter } from "next/navigation";

export function CloseHeader({ title }: { title: string }) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-3 mb-5">
      <button
        onClick={() => router.push("/")}
        className="w-9 h-9 rounded-xl bg-white shadow-[0_2px_6px_rgba(16,24,43,0.08)] flex items-center justify-center text-base shrink-0"
        aria-label="Close"
      >
        ✕
      </button>
      <div className="font-black text-ink text-lg">{title}</div>
    </div>
  );
}
