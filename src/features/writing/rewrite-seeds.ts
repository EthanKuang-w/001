// 改写训练的种子数据（B1）：给一个观点，让学生用多种句式反复改写。
// 目的：同一个意思，多种表达；语法在「换句话说」里顺便练到，不靠背术语。
// 观点取自剑桥雅思 19 的 Writing Task 2 题目。

// 可练的句式（用 key 标识，UI 里显示的是大白话标题，不直接甩术语）
export type RewriteStructure =
  | "passive" // 被动
  | "concession" // 让步
  | "relative-clause" // 定语从句
  | "conditional" // 条件句
  | "cleft-emphasis" // 强调句
  | "nominalisation" // 名词化
  | "comparative"; // 比较级

// 一张句式任务卡：怎么写 + 一个例句
export type GrammarTaskCard = {
  structure: RewriteStructure;
  label: string; // 友好标题（不吓人）
  hint: string; // 大白话怎么写
  example: string; // 一个具体英文例句
};

// 一个改写种子：一个观点 + 要练哪几种句式
export type RewriteSeed = {
  id: string;
  topic: string; // 话题标签
  opinion: string; // 基础观点句（英文）
  gloss: string; // 中文意思，方便学生知道自己在写什么
  difficulty: 1 | 2 | 3;
  taskCards: RewriteStructure[]; // 这个观点安排练的句式
};

// 七种句式的教学卡。例句统一用「竞争」话题，只是示范句型长什么样。
export const GRAMMAR_TASK_CARDS: Record<RewriteStructure, GrammarTaskCard> = {
  passive: {
    structure: "passive",
    label: "让结果当主角（被动）",
    hint: "把「谁做的」往后放或干脆省略，先说被影响的东西。句型：主语 + is/are + 动词过去分词（+ by …）。",
    example: "Competition is encouraged in most schools.",
  },
  concession: {
    structure: "concession",
    label: "先退一步，再反驳（让步）",
    hint: "先承认对方有点道理，再说你真正的看法。开头用 Although / Even though / While。",
    example: "Although competition can be stressful, it pushes people to improve.",
  },
  "relative-clause": {
    structure: "relative-clause",
    label: "把两句话粘成一句（定语从句）",
    hint: "用 which / who / that 把一句补充说明塞进主句里，不用另起一句。",
    example: "Competition, which many students fear, actually builds resilience.",
  },
  conditional: {
    structure: "conditional",
    label: "假设一种情况（条件句）",
    hint: "先给一个 If 情况，再说会发生什么结果。If + 一般现在时, … will/would …。",
    example: "If schools removed all competition, many students would lose motivation.",
  },
  "cleft-emphasis": {
    structure: "cleft-emphasis",
    label: "给重点打聚光灯（强调句）",
    hint: "把最想强调的部分拎到前面。句型：It is … that … 或 What … is …。",
    example: "What competition really teaches is how to handle failure.",
  },
  nominalisation: {
    structure: "nominalisation",
    label: "把动作变成名词（更书面）",
    hint: "把动词换成名词，句子会更正式。encourage → the encouragement of …。",
    example: "The encouragement of competition benefits students.",
  },
  comparative: {
    structure: "comparative",
    label: "做个比较（比较级）",
    hint: "用 -er / more … than，或「the more …, the more …」把两样东西比一比。",
    example: "The more people compete, the more resilient they tend to become.",
  },
};

// 四个种子，来自剑 19 Test 1–4 的 Task 2 题目。
export const REWRITE_SEEDS: RewriteSeed[] = [
  {
    id: "b19t1-competition",
    topic: "竞争 vs 合作",
    opinion: "Competition at school and work brings more benefits than cooperation.",
    gloss: "在学校和职场，竞争带来的好处比合作更多。",
    difficulty: 1,
    taskCards: ["concession", "passive", "relative-clause", "conditional"],
  },
  {
    id: "b19t2-working-week",
    topic: "更短的工作周",
    opinion: "The working week should be shorter so that people have more time to rest.",
    gloss: "工作周应该更短，好让人们有更多时间休息。",
    difficulty: 2,
    taskCards: ["conditional", "comparative", "nominalisation", "concession"],
  },
  {
    id: "b19t3-saving-money",
    topic: "为未来存钱",
    opinion: "Everyone, including young people, should save money for the future.",
    gloss: "每个人，包括年轻人，都应该为未来存钱。",
    difficulty: 2,
    taskCards: ["passive", "concession", "cleft-emphasis", "conditional"],
  },
  {
    id: "b19t4-global-food",
    topic: "全球化的食物供应",
    opinion: "Being able to buy food from all over the world is a positive development.",
    gloss: "能买到来自世界各地的食物是件好事。",
    difficulty: 3,
    taskCards: ["concession", "relative-clause", "comparative", "nominalisation"],
  },
];

export function getRewriteSeeds(): RewriteSeed[] {
  return REWRITE_SEEDS;
}

export function getRewriteSeed(id: string): RewriteSeed | undefined {
  return REWRITE_SEEDS.find((seed) => seed.id === id);
}

export function getTaskCard(structure: RewriteStructure): GrammarTaskCard {
  return GRAMMAR_TASK_CARDS[structure];
}
