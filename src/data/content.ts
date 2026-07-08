// Content ported verbatim from the design handoff prototype
// (IELTS Study App.dc.html). Per the handoff README this copy text
// (including Chinese UI strings) is intentional and final, not placeholder.
//
// This is example/seed content only — see BACKEND_PLAN.md for how the
// real Cambridge 1-21 question bank should eventually replace this file
// via a real content database instead of a hardcoded module.

import type {
  CategoryDrill,
  ReadingQuestion,
  ScoringInfoEntry,
  SkillKey,
  TeacherMessage,
  TopicMastery,
  TypingWord,
  VocabCard,
} from "@/types";

export const VOCAB_CARDS: VocabCard[] = [
  { word: "Excavate", topic: "Archaeology", tagBg: "#f1e9ff", tagColor: "#8b5cf6", chinese: "挖掘；发掘", example: "Archaeologists excavated the site for over a decade before uncovering the tomb." },
  { word: "Artifact", topic: "Archaeology", tagBg: "#f1e9ff", tagColor: "#8b5cf6", chinese: "人工制品；文物", example: "The museum displayed artifacts recovered from the ancient shipwreck." },
  { word: "Sediment", topic: "Geology", tagBg: "#fff3e0", tagColor: "#f59e0b", chinese: "沉积物", example: "Layers of sediment reveal the region's geological history." },
  { word: "Erosion", topic: "Geology", tagBg: "#fff3e0", tagColor: "#f59e0b", chinese: "侵蚀；腐蚀", example: "Coastal erosion has reshaped the cliffs over the past century." },
  { word: "Habitat", topic: "Ecology", tagBg: "#e8f9e6", tagColor: "#22c55e", chinese: "栖息地", example: "Deforestation destroys the natural habitat of many species." },
  { word: "Biodiversity", topic: "Ecology", tagBg: "#e8f9e6", tagColor: "#22c55e", chinese: "生物多样性", example: "The rainforest supports an extraordinary level of biodiversity." },
  { word: "Cognition", topic: "Psychology", tagBg: "#e8f0ff", tagColor: "#3b82f6", chinese: "认知", example: "The study examined how sleep deprivation affects cognition." },
  { word: "Perception", topic: "Psychology", tagBg: "#e8f0ff", tagColor: "#3b82f6", chinese: "感知；知觉", example: "Cultural background can shape a person's perception of time." },
];

export const TYPING_WORDS: TypingWord[] = [
  { chinese: "挖掘；发掘（考古）", answer: "excavate" },
  { chinese: "沉积物", answer: "sediment" },
  { chinese: "栖息地", answer: "habitat" },
  { chinese: "生物多样性", answer: "biodiversity" },
  { chinese: "感知；知觉", answer: "perception" },
];

export const LISTENING_ANSWERS: Record<number, string> = {
  1: "northern",
  2: "urban",
  3: "collars",
  4: "species",
  5: "ecology",
};

export const CONFETTI_COLORS = ["#58cc02", "#1cb0f6", "#ffc800", "#ff4b4b", "#8b5cf6"];

export const READING_PASSAGE =
  "Coral reefs, often called the rainforests of the sea, support around a quarter of all marine species despite covering less than one percent of the ocean floor. Rising sea temperatures cause corals to expel the algae living in their tissues, a process known as bleaching, which can lead to widespread die-offs if the stress is prolonged. Some scientists argue that selectively breeding heat-resistant coral strains could buy reefs time to adapt, though critics say this approach treats the symptom rather than the underlying cause of ocean warming. Marine protected areas have shown some success in aiding recovery, but their effectiveness depends heavily on limiting other stressors such as overfishing and pollution.";

export const CAMBRIDGE_BOOKS_LIST: number[] = Array.from({ length: 21 }, (_, i) => 21 - i);

export const READING_Q: ReadingQuestion[] = [
  { num: 27, text: "Coral reefs cover less than 1% of the ocean floor.", answer: "true" },
  { num: 28, text: "Bleaching occurs when corals absorb more algae.", answer: "false" },
  { num: 29, text: "All scientists agree that breeding heat-resistant coral is the best solution.", answer: "false" },
  { num: 30, text: "Marine protected areas have eliminated overfishing in all regions.", answer: "not given" },
];

export const READING_OPTIONS = [
  { label: "True", value: "true" },
  { label: "False", value: "false" },
  { label: "Not Given", value: "not given" },
] as const;

export const WRITING_PROMPT_TASK1 =
  "Task 1: The chart below shows the percentage of households with internet access in three countries between 2000 and 2020. Summarise the information by selecting and reporting the main features. Write at least 150 words.";
export const WRITING_PROMPT_TASK2 =
  "Task 2: Some people think that governments should invest more in public transport rather than building new roads. To what extent do you agree or disagree? Write at least 250 words.";
export const WRITING_TARGET_WORDS_TASK1 = 150;
export const WRITING_TARGET_WORDS_TASK2 = 250;

export const SPEAKING_TOPICS: Record<number, string[]> = {
  1: ["家乡 Hometown", "工作 / 学习 Work & Study", "兴趣爱好 Hobbies", "家庭与朋友 Family & Friends", "科技 Technology", "旅行 Travel"],
  2: ["人物 Describe a Person", "地点 Describe a Place", "事件 Describe an Event", "物品 Describe an Object"],
  3: ["社会与文化", "科技与生活", "教育与工作", "环境与可持续发展"],
};

export const SPEAKING_PART1_Q = "Do you often use public transport? Why or why not?";
export const SPEAKING_PART2_CARD = {
  topic: "Describe a skill you would like to learn.",
  bullets: ["What the skill is", "Why you want to learn it", "How you would learn it", "And explain how it would benefit you"],
};
export const SPEAKING_PART3_Q = "Do you think traditional skills are becoming less important nowadays?";

// AI feedback is fully mocked in the prototype and stays mocked here —
// see BACKEND_PLAN.md section 5 for the pluggable ScoringProvider design
// that will replace this once a real speech-scoring integration exists.
export const SPEAKING_FEEDBACK_MOCK = {
  band: 6.5,
  subscores: [
    { label: "Fluency & Coherence", score: 6.5 },
    { label: "Lexical Resource", score: 6.0 },
    { label: "Grammatical Range", score: 6.5 },
    { label: "Pronunciation", score: 7.0 },
  ],
  tips: [
    '尝试使用更多连接词过渡观点，如 "in addition"、"on the other hand"',
    "注意区分一般过去时和现在完成时的使用场景",
    "可适当增加从句结构（如定语从句）以提升语法多样性",
  ],
};

export const EXAM_DATE_STR = "2026-09-13";

export const WEEKLY_XP_HISTORY_MOCK = [35, 60, 20, 75, 40, 55];
export const WEEKLY_SESSIONS_MOCK = 8;

export const SCHEDULE_META: Record<SkillKey, { icon: string; label: string }> = {
  vocab: { icon: "📚", label: "词汇" },
  typing: { icon: "⌨️", label: "拼写" },
  listening: { icon: "🎧", label: "听力" },
  reading: { icon: "📖", label: "阅读" },
  writing: { icon: "✍️", label: "写作" },
  speaking: { icon: "🎤", label: "口语" },
  rest: { icon: "💤", label: "休息" },
};
export const SCHEDULE_ORDER: SkillKey[] = ["vocab", "typing", "listening", "reading", "writing", "speaking", "rest"];
export const DEFAULT_WEEKLY_SCHEDULE: SkillKey[] = ["listening", "reading", "vocab", "writing", "speaking", "typing", "rest"];
export const WEEKDAY_LABELS_CN = ["一", "二", "三", "四", "五", "六", "日"];

export const TEACHER_MESSAGES: TeacherMessage[] = [
  { id: 1, teacher: "Chen 老师", date: "Jul 6", kind: "assignment", text: "请完成 Cambridge 18 Test 2 阅读，并在本周五前提交答案截图。", status: "pending", unread: true, reply: "" },
  { id: 2, teacher: "Wang 老师", date: "Jul 4", kind: "feedback", text: "你上周的写作 Task 2 论证逻辑有明显提升，注意衔接词的多样性。", status: "read", unread: true, reply: "" },
  { id: 3, teacher: "Chen 老师", date: "Jul 1", kind: "assignment", text: "口语 Part 2 \"Describe a person\" 录音练习，完成后提交录音。", status: "done", unread: false, reply: "" },
];

export const SCORING_INFO: Record<"listening" | "reading" | "writing" | "speaking", ScoringInfoEntry> = {
  listening: {
    label: "Listening",
    type: "raw-score",
    note: "雅思听力共 40 题，评分依据正确题数直接换算为对应分数段（如 36–40 题对应 8.5–9 分），是四项中唯一采用客观计分的部分。",
    estimate: 6.0,
    tip: "你的听力正确率大致对应 Band 6 左右。Part 3、4 的同义替换识别与多题型切换是当前主要瓶颈。",
  },
  reading: {
    label: "Reading",
    type: "raw-score",
    note: "阅读同样满分 40 题，正确题数换算成分数段，但因文章难度更高，同样正确题数换算出的分数标准比听力略严格。",
    estimate: 6.5,
    tip: "定位细节题正确率较高，但 True/False/Not Given 判断和同义替换识别仍是主要失分点。",
  },
  writing: {
    label: "Writing",
    type: "criteria",
    dimensions: [
      { name: "Task Achievement / Response", desc: "是否完整回应题目要求，论点是否清晰、论据是否充分展开" },
      { name: "Coherence & Cohesion", desc: "段落逻辑是否清晰，衔接词的使用是否自然、多样" },
      { name: "Lexical Resource", desc: "词汇量、用词的准确度与灵活度" },
      { name: "Grammatical Range & Accuracy", desc: "句式结构的多样性与语法准确率" },
    ],
    estimate: 5.5,
    tip: "语法准确度整体稳定，但论证逻辑的展开与词汇多样性还有提升空间，是当前拉分的短板。",
  },
  speaking: {
    label: "Speaking",
    type: "criteria",
    dimensions: [
      { name: "Fluency & Coherence", desc: "表达是否流畅、停顿是否自然、逻辑是否连贯" },
      { name: "Lexical Resource", desc: "词汇丰富度与话题相关表达的准确性" },
      { name: "Grammatical Range & Accuracy", desc: "句式变化的丰富度与语法准确率" },
      { name: "Pronunciation", desc: "语音语调、重音与连读的自然度" },
    ],
    estimate: 6.0,
    tip: "整体流利度不错，但重复用词较多，尝试使用更丰富的从句结构会更有帮助。",
  },
};

export const INITIAL_TOPICS_DATA: TopicMastery[] = [
  { name: "Archaeology", mastery: 72, color: "#8b5cf6" },
  { name: "Geology", mastery: 45, color: "#f59e0b" },
  { name: "Ecology", mastery: 88, color: "#22c55e" },
  { name: "Psychology", mastery: 60, color: "#3b82f6" },
];

export const LISTENING_CATEGORIES: CategoryDrill[] = [
  { title: "信息定位 / 细节捕捉型", subtitle: "定位关键词，捕捉具体信息", accent: "#3b82f6" },
  { title: "整体理解 / 逻辑归纳型", subtitle: "把握主旨，归纳段落逻辑", accent: "#8b5cf6" },
  { title: "空间方位 / 图形理解型", subtitle: "地图、图表方位与结构理解", accent: "#22c55e" },
  { title: "流程 / 因果关系理解型", subtitle: "流程顺序与因果关系推理", accent: "#f59e0b" },
];

export const READING_CATEGORIES: CategoryDrill[] = [
  { title: "判断题型（True / False / Not Given）", subtitle: "核对陈述与原文信息是否一致", accent: "#3b82f6" },
  { title: "段落信息匹配型", subtitle: "将信息定位到对应段落", accent: "#8b5cf6" },
  { title: "标题匹配型", subtitle: "为段落匹配合适的标题", accent: "#22c55e" },
  { title: "细节理解 / 单选题型", subtitle: "定位细节，理解具体信息", accent: "#f59e0b" },
];

export const WRITING_CATEGORIES: (CategoryDrill & { taskNum: 1 | 2 })[] = [
  { title: "图表报告型（Task 1）", subtitle: "折线图、柱状图、饼图数据描述", accent: "#3b82f6", taskNum: 1 },
  { title: "地图流程型（Task 1）", subtitle: "地图变化与工艺流程描述", accent: "#22c55e", taskNum: 1 },
  { title: "观点论证型（Task 2）", subtitle: "议论文，陈述并论证立场", accent: "#8b5cf6", taskNum: 2 },
  { title: "利弊 / 问题解决型（Task 2）", subtitle: "分析利弊或提出解决方案", accent: "#f59e0b", taskNum: 2 },
];
