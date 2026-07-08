"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SessionTopBar } from "@/components/SessionTopBar";
import { ResultsPanel } from "@/components/ResultsPanel";
import { VOCAB_CARDS } from "@/data/content";
import { useAppStore } from "@/store/app-store";
import { XP_PER_KNOWN_VOCAB } from "@/lib/scoring";
import type { VocabCard, WrongItem } from "@/types";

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

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    startSession();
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

  const progressPct = Math.round((index / (deck.length || 1)) * 100);

  return (
    <div className="max-w-[480px] mx-auto">
      <SessionTopBar progressPct={progressPct} />

      <div className="text-center text-[12.5px] font-extrabold text-muted1 mb-3.5">
        {deckLabel} · Card {index + 1} of {deck.length}
      </div>

      <div
        onClick={() => setFlipped(!flipped)}
        className="w-full h-[400px] bg-white rounded-4xl shadow-popCard flex flex-col items-center justify-center p-8 cursor-pointer relative text-center"
      >
        <div
          className="absolute top-[22px] left-[22px] text-[11.5px] font-black py-1.5 px-3 rounded-[10px] tracking-wide"
          style={{ background: currentCard.tagBg, color: currentCard.tagColor }}
        >
          {currentCard.topic}
        </div>
        {!flipped ? (
          <>
            <div className="text-[42px] font-black text-ink">{currentCard.word}</div>
            <div className="mt-6 text-xs font-extrabold text-muted3 tracking-wide">CLICK TO FLIP</div>
          </>
        ) : (
          <>
            <div className="text-[28px] font-black text-ink mb-4">{currentCard.chinese}</div>
            <div className="text-[15px] text-muted2 font-semibold leading-relaxed italic">
              &quot;{currentCard.example}&quot;
            </div>
          </>
        )}
      </div>

      <div className="flex gap-4 py-6 justify-center">
        <button
          onClick={() => advance(false)}
          className="w-[68px] h-[68px] rounded-2xl bg-white flex items-center justify-center text-[28px] border-2 border-redBg2 text-red shadow-[0_6px_16px_rgba(239,68,68,0.18)] hover:bg-[#fff0f1]"
        >
          ✕
        </button>
        <button
          onClick={() => advance(true)}
          className="w-[68px] h-[68px] rounded-2xl bg-white flex items-center justify-center text-[28px] border-2 border-[#cdeecb] text-green2 shadow-[0_6px_16px_rgba(34,197,94,0.18)] hover:bg-[#f0fbee]"
        >
          ✓
        </button>
      </div>
      <div className="text-center text-xs text-muted3 font-bold">✕ don&apos;t know · ✓ know</div>
    </div>
  );
}

export default function VocabularyPage() {
  return (
    <Suspense fallback={null}>
      <VocabularyInner />
    </Suspense>
  );
}
