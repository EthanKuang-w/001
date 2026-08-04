"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/store/app-store";
import { loadGrammarTaskCards, loadRewriteSeeds } from "./content-store";
import { judgeRewrites } from "./rewrite-scoring-client";
import type { GrammarTaskCard, RewriteSeed } from "../rewrite-seeds";
import type { RewriteJudgeItem } from "@/server/scoring/rewrite-scoring";
import { RewritePicker } from "./components/RewritePicker";
import { RewriteWorkspace } from "./components/RewriteWorkspace";
import { RewriteResults } from "./components/RewriteResults";

type Stage = "picker" | "session" | "grading" | "results";

// 改写训练的状态机：选观点 → 逐句改写 → AI 判卷 → 结算。
export function RewriteTrainer() {
  const addXP = useAppStore((s) => s.addXP);
  const markDoneToday = useAppStore((s) => s.markDoneToday);

  const [seeds, setSeeds] = useState<RewriteSeed[] | null>(null);
  const [cards, setCards] = useState<GrammarTaskCard[] | null>(null);
  const [stage, setStage] = useState<Stage>("picker");
  const [seedId, setSeedId] = useState<string | null>(null);
  const [results, setResults] = useState<{ xp: number; attempted: number; aiAvailable: boolean; items: RewriteJudgeItem[] }>({
    xp: 0,
    attempted: 0,
    aiAvailable: false,
    items: [],
  });

  useEffect(() => {
    loadRewriteSeeds().then(setSeeds);
    loadGrammarTaskCards().then(setCards);
  }, []);

  const seed = seedId ? seeds?.find((s) => s.id === seedId) : undefined;

  function start(id: string) {
    setSeedId(id);
    setStage("session");
  }

  async function finish(result: { attempted: number; total: number; answers: string[] }) {
    if (!seed || !cards) return;
    setStage("grading");
    markDoneToday("writing");

    try {
      const response = await judgeRewrites({
        seedOpinion: seed.opinion,
        seedGloss: seed.gloss,
        items: seed.taskCards.map((cardId, i) => {
          const card = cards.find((c) => c.id === cardId);
          return {
            structureId: cardId,
            structureLabel: card?.label ?? cardId,
            structureHint: card?.hint ?? "",
            structureExample: card?.example ?? "",
            studentAnswer: result.answers[i] ?? "",
          };
        }),
      });

      if (response.available) {
        const passCount = response.results.filter((r) => r.verdict === "pass").length;
        const xp = passCount * 20;
        addXP(xp);
        setResults({ xp, attempted: result.attempted, aiAvailable: true, items: response.results });
      } else {
        // 本地临时 XP：按写出的不同表达数量给；AI 判卷没配置时的兜底。
        const xp = result.attempted * 15;
        addXP(xp);
        setResults({ xp, attempted: result.attempted, aiAvailable: false, items: [] });
      }
    } catch {
      const xp = result.attempted * 15;
      addXP(xp);
      setResults({ xp, attempted: result.attempted, aiAvailable: false, items: [] });
    }

    setStage("results");
  }

  if (!seeds || !cards) {
    return <div className="max-w-[720px] mx-auto text-center text-text2 font-semibold py-10">加载中…</div>;
  }

  if (stage === "grading") {
    return <div className="max-w-[720px] mx-auto text-center text-text2 font-semibold py-10">正在提取答案并交给 DeepSeek 检查…</div>;
  }

  if (stage === "results") {
    return (
      <RewriteResults
        xp={results.xp}
        aiAvailable={results.aiAvailable}
        items={results.items}
        fallbackAttempted={results.attempted}
        onRetry={() => (seedId ? start(seedId) : setStage("picker"))}
      />
    );
  }

  if (stage === "session" && seed) {
    return <RewriteWorkspace seed={seed} cards={cards} onComplete={finish} />;
  }

  return <RewritePicker seeds={seeds} onSelect={start} />;
}

