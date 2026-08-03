"use client";

// 改写训练内容的读写：云优先（Neon Postgres，经 /api/state）+ 本地兜底，
// 与进度存储走同一条 CloudFirstStore 管道。/admin/rewrite 页面调这里的 save* 来改内容。
import { getProgressStore } from "@/store/persistence";
import {
  DEFAULT_GRAMMAR_TASK_CARDS,
  DEFAULT_REWRITE_SEEDS,
  type GrammarTaskCard,
  type RewriteSeed,
} from "../rewrite-seeds";

const SEEDS_KEY = "content:rewrite-seeds";
const CARDS_KEY = "content:grammar-task-cards";

export async function loadRewriteSeeds(): Promise<RewriteSeed[]> {
  const { value } = await getProgressStore().read<RewriteSeed[]>(SEEDS_KEY, DEFAULT_REWRITE_SEEDS);
  return value;
}

export async function saveRewriteSeeds(seeds: RewriteSeed[]): Promise<void> {
  await getProgressStore().write(SEEDS_KEY, seeds);
}

export async function loadGrammarTaskCards(): Promise<GrammarTaskCard[]> {
  const { value } = await getProgressStore().read(CARDS_KEY, DEFAULT_GRAMMAR_TASK_CARDS);
  return value;
}

export async function saveGrammarTaskCards(cards: GrammarTaskCard[]): Promise<void> {
  await getProgressStore().write(CARDS_KEY, cards);
}
