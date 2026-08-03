"use client";

import { useState } from "react";
import { ResultsPanel } from "@/components/ResultsPanel";
import { useAppStore } from "@/store/app-store";
import { getRewriteSeed, getRewriteSeeds } from "../rewrite-seeds";
import { RewritePicker } from "./components/RewritePicker";
import { RewriteWorkspace } from "./components/RewriteWorkspace";

type Stage = "picker" | "session" | "results";

// 改写训练的状态机：选观点 → 逐句改写 → 结算，套用写作模块现成的三段式。
export function RewriteTrainer() {
  const addXP = useAppStore((s) => s.addXP);
  const markDoneToday = useAppStore((s) => s.markDoneToday);

  const [stage, setStage] = useState<Stage>("picker");
  const [seedId, setSeedId] = useState<string | null>(null);
  const [results, setResults] = useState({ xp: 0, attempted: 0 });

  const seed = seedId ? getRewriteSeed(seedId) : undefined;

  function start(id: string) {
    setSeedId(id);
    setStage("session");
  }

  function finish(attempted: number) {
    // 本地临时 XP：按写出的不同表达数量给；正式的多样性打分是 B3/B4。
    const xp = attempted * 15;
    addXP(xp);
    markDoneToday("writing");
    setResults({ xp, attempted });
    setStage("results");
  }

  if (stage === "results") {
    return (
      <ResultsPanel
        headline="Nice rewriting!"
        xp={results.xp}
        correct={results.attempted}
        wrongItems={[]}
        isWriting
        metricLabel="种不同表达"
        onRetry={() => (seedId ? start(seedId) : setStage("picker"))}
      />
    );
  }

  if (stage === "session" && seed) {
    return <RewriteWorkspace seed={seed} onComplete={(r) => finish(r.attempted)} />;
  }

  return <RewritePicker seeds={getRewriteSeeds()} onSelect={start} />;
}
