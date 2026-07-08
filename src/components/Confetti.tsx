"use client";

import { useMemo } from "react";
import { CONFETTI_COLORS } from "@/data/content";

// 14 falling colored squares, matching the design handoff's celebration
// animation on the Results screen. Only ever mounted client-side after a
// user action, so Math.random() here does not cause hydration mismatches.
export function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        left: Math.round(Math.random() * 92),
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        dur: 1.8 + Math.random() * 1.2,
        delay: Math.random() * 0.4,
      })),
    []
  );

  return (
    <>
      {pieces.map((c, i) => (
        <div
          key={i}
          className="absolute top-0 w-[9px] h-[9px] rounded-sm z-0"
          style={{
            left: `${c.left}%`,
            background: c.color,
            animation: `confettiFall ${c.dur}s ease-in ${c.delay}s 1`,
          }}
        />
      ))}
    </>
  );
}
