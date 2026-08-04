"use client";

import { useEffect, useState } from "react";
import { CloseHeader } from "@/components/CloseHeader";
import type { GrammarTaskCard, RewriteSeed } from "../../rewrite-seeds";
import { loadGrammarTaskCards, loadRewriteSeeds, saveGrammarTaskCards, saveRewriteSeeds } from "../content-store";

function emptySeed(): RewriteSeed {
  return { id: `seed-${Date.now()}`, topic: "", opinion: "", gloss: "", difficulty: 1, taskCards: [] };
}

function emptyCard(): GrammarTaskCard {
  return { id: `structure-${Date.now()}`, label: "", concept: "", hint: "", example: "" };
}

// 改写训练内容的管理后台：直接改这里就存进 Neon（云优先，见 content-store.ts），不用碰代码。
// 句式不限于起步的 7 种，下面可以随时新增/删除句式卡。
export function RewriteContentAdmin() {
  const [seeds, setSeeds] = useState<RewriteSeed[] | null>(null);
  const [cards, setCards] = useState<GrammarTaskCard[] | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  useEffect(() => {
    loadRewriteSeeds().then(setSeeds);
    loadGrammarTaskCards().then(setCards);
  }, []);

  if (!seeds || !cards) {
    return <div className="max-w-[900px] mx-auto text-center text-text2 font-semibold py-10">加载中…</div>;
  }

  function updateSeed(index: number, patch: Partial<RewriteSeed>) {
    setSeeds((prev) => prev!.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  function toggleStructure(index: number, cardId: string) {
    setSeeds((prev) =>
      prev!.map((s, i) => {
        if (i !== index) return s;
        const has = s.taskCards.includes(cardId);
        return { ...s, taskCards: has ? s.taskCards.filter((t) => t !== cardId) : [...s.taskCards, cardId] };
      }),
    );
  }

  function removeSeed(index: number) {
    setSeeds((prev) => prev!.filter((_, i) => i !== index));
  }

  function addSeed() {
    setSeeds((prev) => [...prev!, emptySeed()]);
  }

  function updateCard(index: number, patch: Partial<GrammarTaskCard>) {
    setCards((prev) => prev!.map((c, i) => (i === index ? { ...c, ...patch } : c)));
  }

  // 改 id 会跟着把引用这张卡的观点里的引用一起改掉，不会断引用。
  function renameCard(oldId: string, newId: string) {
    setCards((prev) => prev!.map((c) => (c.id === oldId ? { ...c, id: newId } : c)));
    setSeeds((prev) =>
      prev!.map((s) => ({ ...s, taskCards: s.taskCards.map((t) => (t === oldId ? newId : t)) })),
    );
  }

  function removeCard(index: number) {
    setCards((prev) => prev!.filter((_, i) => i !== index));
  }

  function addCard() {
    setCards((prev) => [...prev!, emptyCard()]);
  }

  async function saveAll() {
    if (!seeds || !cards) return;
    setStatus("saving");
    try {
      await Promise.all([saveRewriteSeeds(seeds), saveGrammarTaskCards(cards)]);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="max-w-[900px] mx-auto pb-24">
      <CloseHeader title="改写训练内容管理" />

      <section className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-black text-ink text-base">句式教学卡</h2>
          <button onClick={addCard} className="text-[13px] font-extrabold text-purple">
            + 新增句式
          </button>
        </div>
        <div className="flex flex-col gap-3">
          {cards.map((card, index) => (
            <div key={index} className="bg-white rounded-2xl p-4 shadow-card">
              <div className="flex items-center justify-between mb-2 gap-2">
                <input
                  value={card.id}
                  onChange={(e) => renameCard(card.id, e.target.value)}
                  placeholder="id（英文短词，不要重复）"
                  className="text-[11px] font-black text-muted2 border-2 border-border1 rounded-lg px-3 py-1.5 outline-none focus:border-purple"
                />
                <button onClick={() => removeCard(index)} className="text-[12px] font-extrabold text-red-500 shrink-0">
                  删除
                </button>
              </div>
              <input
                value={card.label}
                onChange={(e) => updateCard(index, { label: e.target.value })}
                placeholder="友好标题"
                className="w-full mb-2 text-[14px] font-bold text-ink border-2 border-border1 rounded-lg px-3 py-2 outline-none focus:border-purple"
              />
              <textarea
                value={card.concept}
                onChange={(e) => updateCard(index, { concept: e.target.value })}
                placeholder="这个语法概念本身是什么（给不懂术语的学生看）"
                className="w-full mb-2 text-[13px] text-text2 border-2 border-border1 rounded-lg px-3 py-2 outline-none resize-y focus:border-purple"
              />
              <textarea
                value={card.hint}
                onChange={(e) => updateCard(index, { hint: e.target.value })}
                placeholder="大白话怎么写"
                className="w-full mb-2 text-[13px] text-text2 border-2 border-border1 rounded-lg px-3 py-2 outline-none resize-y focus:border-purple"
              />
              <input
                value={card.example}
                onChange={(e) => updateCard(index, { example: e.target.value })}
                placeholder="例句"
                className="w-full text-[13px] text-ink border-2 border-border1 rounded-lg px-3 py-2 outline-none focus:border-purple"
              />
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-black text-ink text-base">观点种子</h2>
          <button onClick={addSeed} className="text-[13px] font-extrabold text-purple">
            + 新增观点
          </button>
        </div>
        <div className="flex flex-col gap-3">
          {seeds.map((seed, index) => (
            <div key={seed.id} className="bg-white rounded-2xl p-4 shadow-card">
              <div className="flex items-center justify-between mb-2">
                <input
                  value={seed.topic}
                  onChange={(e) => updateSeed(index, { topic: e.target.value })}
                  placeholder="话题标签"
                  className="text-[13px] font-bold text-purple border-2 border-border1 rounded-lg px-3 py-1.5 outline-none focus:border-purple"
                />
                <button onClick={() => removeSeed(index)} className="text-[12px] font-extrabold text-red-500">
                  删除
                </button>
              </div>
              <input
                value={seed.opinion}
                onChange={(e) => updateSeed(index, { opinion: e.target.value })}
                placeholder="观点句（英文）"
                className="w-full mb-2 text-[14px] font-bold text-ink border-2 border-border1 rounded-lg px-3 py-2 outline-none focus:border-purple"
              />
              <input
                value={seed.gloss}
                onChange={(e) => updateSeed(index, { gloss: e.target.value })}
                placeholder="中文意思"
                className="w-full mb-2 text-[13px] text-text2 border-2 border-border1 rounded-lg px-3 py-2 outline-none focus:border-purple"
              />
              <div className="flex items-center gap-3 mb-2">
                <span className="text-[12px] font-extrabold text-muted2">难度</span>
                {[1, 2, 3].map((d) => (
                  <label key={d} className="flex items-center gap-1 text-[12px] font-bold text-text2">
                    <input
                      type="radio"
                      checked={seed.difficulty === d}
                      onChange={() => updateSeed(index, { difficulty: d as 1 | 2 | 3 })}
                    />
                    {d}
                  </label>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {cards.map((c) => (
                  <label
                    key={c.id}
                    className="flex items-center gap-1 text-[12px] font-bold text-text2 bg-[#f3ecff] px-2 py-1 rounded-lg"
                  >
                    <input
                      type="checkbox"
                      checked={seed.taskCards.includes(c.id)}
                      onChange={() => toggleStructure(index, c.id)}
                    />
                    {c.label || c.id}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border1 p-4 flex items-center justify-end gap-3">
        {status === "saved" && <span className="text-[13px] font-bold text-green-600">已保存</span>}
        {status === "error" && <span className="text-[13px] font-bold text-red-500">保存失败，重试一下</span>}
        <button
          onClick={saveAll}
          disabled={status === "saving"}
          className="bg-ink text-white py-3 px-7 rounded-2xl font-black text-[14px] shadow-elevated disabled:opacity-50"
        >
          {status === "saving" ? "保存中…" : "保存"}
        </button>
      </div>
    </div>
  );
}
