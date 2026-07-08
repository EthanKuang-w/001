"use client";

import { useRouter } from "next/navigation";

interface SessionTopBarProps {
  progressPct: number;
}

// Close (X) + progress bar header shared by Vocabulary/Typing/Listening
// practice screens. The original prototype also showed a hearts row here;
// hearts were dropped from scope, so this is progress-bar only.
export function SessionTopBar({ progressPct }: SessionTopBarProps) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-3 mb-[22px]">
      <button
        onClick={() => router.push("/")}
        className="w-9 h-9 rounded-xl bg-white shadow-[0_2px_6px_rgba(16,24,43,0.08)] flex items-center justify-center text-base shrink-0"
        aria-label="Close"
      >
        ✕
      </button>
      <div className="flex-1 h-3 bg-border1 rounded-lg overflow-hidden">
        <div
          className="h-full rounded-lg transition-all duration-300"
          style={{ background: "linear-gradient(90deg,#1cb0f6,#0d8fd6)", width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
}
