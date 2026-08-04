// 改写训练的内容类型定义 + 兜底默认值。
// 真正的内容存在 Neon Postgres（走 src/store/persistence 的云优先/本地兜底），
// 在 /admin/rewrite 页面里管理，不用改代码。这里的 DEFAULT_* 只是云端还没写入时的初始值。

import rawSeeds from "@/data/rewrite-seeds.json";
import rawTaskCards from "@/data/grammar-task-cards.json";

// 句式不再写死成固定几种：id 是任意字符串，在 /admin/rewrite 里可以新增/删除句式卡。

// 一张句式任务卡：怎么写 + 一个例句
export type GrammarTaskCard = {
  id: string;
  label: string; // 友好标题（不吓人）
  concept: string; // 大白话解释这个语法概念本身是什么（给不知道术语的学生看）
  hint: string; // 大白话怎么写
  example: string; // 一个具体英文例句
};

// 一个改写种子：一个观点 + 要练哪几种句式（按 GrammarTaskCard.id 引用）
export type RewriteSeed = {
  id: string;
  topic: string; // 话题标签
  opinion: string; // 基础观点句（英文）
  gloss: string; // 中文意思，方便学生知道自己在写什么
  difficulty: 1 | 2 | 3;
  taskCards: string[]; // 这个观点安排练的句式（GrammarTaskCard.id 列表）
};

// 句式教学卡，云端没有记录时的兜底默认值（起步给了 7 种，之后在 /admin/rewrite 里随便加）。
export const DEFAULT_GRAMMAR_TASK_CARDS: GrammarTaskCard[] = rawTaskCards as GrammarTaskCard[];

// 观点种子，云端没有记录时的兜底默认值。
export const DEFAULT_REWRITE_SEEDS: RewriteSeed[] = rawSeeds as RewriteSeed[];
