"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ResultsPanel } from "@/components/ResultsPanel";
import { VOCAB_CARDS } from "@/data/content";
import { useAppStore } from "@/store/app-store";
import { XP_PER_KNOWN_VOCAB } from "@/lib/scoring";
import type { VocabCard, WrongItem } from "@/types";
import { VocabularyCardSession } from "./components/VocabularyCardSession";

function buildDeck(isReview: boolean, globalVocabMissed: VocabCard[]): { deck: VocabCard[]; label: string } {
  if (isReview) return { deck: [...globalVocabMissed], label: "Review" };
  return { deck: [...VOCAB_CARDS], label: "Vocabulary" };
}

function VocabularyInner() {
  const searchParams = useSearchParams();
  const isReview = searchParams.get("mode") === "review";
  const globalVocabMissed = useAppStore((s) => s.globalVocabMissed);
  const addVocabMissed = useAppStore((s) => s.addVocabMissed);
  const removeVocabMissed = useAppStore((s) => s.removeVocabMissed);
  const addXP = useAppStore((s) => s.addXP);
  const markDoneToday = useAppStore((s) => s.markDoneToday);

  const [deck, setDeck] = useState<VocabCard[]>([]);
  const [deckLabel, setDeckLabel] = useState("Vocabulary");
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [missedThisSession, setMissedThisSession] = useState<VocabCard[]>([]);
  const [stage, setStage] = useState<"session" | "results">("session");
  const [results, setResults] = useState<{ xp: number; correct: number; wrongItems: WrongItem[] }>({
    xp: 0,
    correct: 0,
    wrongItems: [],
  });

  function startSession() {
    const { deck: newDeck, label } = buildDeck(isReview, globalVocabMissed);
    setDeck(newDeck);
    setDeckLabel(label);
    setIndex(0);
    setFlipped(false);
    setKnownCount(0);
    setMissedThisSession([]);
    setStage("session");
  }

  useEffect(() => {
    const { deck: nextDeck, label } = buildDeck(
      isReview,
      useAppStore.getState().globalVocabMissed
    );
    setDeck(nextDeck);
    setDeckLabel(label);
    setIndex(0);
    setFlipped(false);
    setKnownCount(0);
    setMissedThisSession([]);
    setStage("session");
  }, [isReview]);

  const currentCard = deck[index];

  function advance(known: boolean) {
    if (!currentCard) return;
    if (known) removeVocabMissed(currentCard.word);
    else addVocabMissed(currentCard);

    const isLast = index + 1 >= deck.length;
    const nextKnownCount = knownCount + (known ? 1 : 0);
    const nextMissed = known ? missedThisSession : [...missedThisSession, currentCard];

    if (isLast) {
      const xp = nextKnownCount * XP_PER_KNOWN_VOCAB;
      addXP(xp);
      markDoneToday("vocab");
      setResults({
        xp,
        correct: nextKnownCount,
        wrongItems: nextMissed.map((c) => ({ given: c.word, correct: c.chinese })),
      });
      setStage("results");
    } else {
      setIndex(index + 1);
      setFlipped(false);
      setKnownCount(nextKnownCount);
      setMissedThisSession(nextMissed);
    }
  }

  if (deck.length === 0) {
    return (
      <div className="max-w-[480px] mx-auto text-center pt-20 text-muted1 font-bold">
        没有需要复习的生词了，返回首页看看其它练习吧。
      </div>
    );
  }

  if (stage === "results") {
    return (
      <ResultsPanel
        headline="Session Complete!"
        xp={results.xp}
        correct={results.correct}
        wrongItems={results.wrongItems}
        onRetry={startSession}
      />
    );
  }

  return (
    <VocabularyCardSession card={currentCard} deckLabel={deckLabel} index={index} total={deck.length} flipped={flipped} onFlip={() => setFlipped(!flipped)} onAnswer={advance} />
  );
}

export function VocabularyPractice() {
  return (
    <Suspense fallback={null}>
      <VocabularyInner />
    </Suspense>
  );
}
