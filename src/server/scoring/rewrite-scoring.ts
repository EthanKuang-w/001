// AI 判卷：检查学生的改写是否真的用对了目标句式、语法对不对、意思有没有跑偏，
// 外加词汇多样性 / 连接词重复 / 离雅思9分还差什么这三项诊断信息。
// 没配置 API key 时不编造结果，调用方会拿到 available:false。

export type GrammarErrorItem = { quote: string; fix: string };

export type RewriteJudgeItem = {
  structureId: string;
  structureLabel: string;
  studentAnswer: string;
  structureUsed: boolean;
  structureNote: string;
  grammatical: boolean;
  grammarErrors: GrammarErrorItem[];
  meaningPreserved: boolean;
  meaningNote: string;
  lexicalDiversity: { score: 0 | 1 | 2; note: string };
  connectorVariety: { used: string; isRepetitive: boolean; suggestion: string };
  band9Gap: { estimatedBand: string; gapNote: string };
  // pass/fail 只看 structureUsed/grammatical/meaningPreserved 三项，词汇/连接词/9分差距只是诊断信息，不拉低及格线。
  verdict: "pass" | "partial" | "fail";
};

export type RewriteJudgeRequestItem = {
  structureId: string;
  structureLabel: string;
  structureHint: string;
  structureExample: string;
  studentAnswer: string;
};

export type RewriteJudgeRequest = {
  seedOpinion: string;
  seedGloss: string;
  items: RewriteJudgeRequestItem[];
};

export interface RewriteScoringProvider {
  judge(req: RewriteJudgeRequest): Promise<RewriteJudgeItem[]>;
}

// 没配 API key 时用这个占位：直接抛错，让上层知道"AI 判卷不可用"，而不是给假结果。
export class NoopRewriteScoringProvider implements RewriteScoringProvider {
  async judge(): Promise<RewriteJudgeItem[]> {
    throw new Error("AI scoring not configured");
  }
}

const SYSTEM_PROMPT = `你是一名雅思写作老师，专门检查学生是否正确用指定句式改写了一句话。
针对每一条改写，依次判断以下六项，标准按雅思9分水平校准（不是及格线，是最高标准）：

1. structureUsed（结构是否正确）
   - 学生的句子是否真的具备这个句式的语法特征（比如指定"被动语态"，句子里必须有be+过去分词的真实被动结构，不能只是换了个词序）
   - 如果句式用错或者根本不是要求的句式，判定为false，并说明学生实际写的是什么结构

2. grammatical（语法是否正确、通顺）
   - 句子本身语法是否正确，包括主谓一致、时态、冠词、介词搭配这些细节
   - 按9分标准判断：不是"看得懂就算对"，而是"这句话放进雅思范文里会不会显得别扭"

3. meaningPreserved（意思是否和原句一致）
   - 改写后的核心信息、逻辑关系是否和原句一致，不能改变原意或者丢失关键信息
   - 如果改写引入了原句没有的绝对化表述（比如原句是"可能"，改写后变成"一定"），也判定为false

4. lexicalDiversity（词汇多样性，对照原句判断）
   - 学生是否只是简单替换了句式外壳，核心词汇和原句一模一样，还是主动替换了同义词/更精准的表达
   - 给出0-2分：0=完全没有词汇变化；1=替换了1-2个词；2=多处替换且替换后更精准、更贴近学术语域
   - 如果学生词汇和原句完全相同，即使句式和语法都对，也要在这里明确指出"句式对了，但只是套壳，没有真正练到词汇"

5. connectorVariety（连接词/逻辑衔接是否恰当且不重复）
   - 如果这次改写需要用到连接词（比如让步状语从句需要although/whereas/despite这类），检查用的是不是恰当且不落俗套的连接词
   - 如果学生反复使用同一个连接词（比如无论什么句式都用because），要明确指出这个重复模式
   - 如果这个句式本身不需要连接词（如被动、定语从句、名词化、比较级），used填空字符串，isRepetitive填false，suggestion填空字符串，不要编造一个不存在的连接词

6. band9Gap（离9分还差什么，即使前面5项都通过）
   - 即使语法结构全对，也要评估这句话是否达到9分水准的"自然度"和"精确度"——9分要求的是"选词自然老练、几乎不见斧凿痕迹"，不是"语法正确"就到顶
   - 具体指出：这句话如果满分是9分，现在大概是几分，且差在哪一个具体细节（用词稍显生硬/连接词稍显机械/句子结构对但不是母语者会这样表达的方式）
   - 这一项纯粹是诊断信息，不影响这道题算不算通过

只输出JSON，不要任何其他文字，格式为：
{"results": [{
  "structureId": "...",
  "structureUsed": true/false,
  "structureNote": "具体说明学生用的是什么结构，是否匹配要求",
  "grammatical": true/false,
  "grammarErrors": [{"quote": "原句中的问题片段", "fix": "修改建议"}],
  "meaningPreserved": true/false,
  "meaningNote": "如果意思跑偏了，具体说明哪里跑偏，没跑偏则给空字符串",
  "lexicalDiversity": {"score": 0/1/2, "note": "具体说明替换了哪些词，或指出完全没有替换"},
  "connectorVariety": {"used": "学生用的连接词", "isRepetitive": true/false, "suggestion": "如果重复，给出2-3个可以替换的说法"},
  "band9Gap": {"estimatedBand": "X.X", "gapNote": "离9分具体差在哪一个细节，给出一个更自然的改写示范"}
}]}

注意：pass/fail 的最终判定只由 structureUsed、grammatical、meaningPreserved 三项决定，lexicalDiversity/connectorVariety/band9Gap 只是额外的诊断反馈，不要因为词汇单一或离9分有差距就把 structureUsed/grammatical/meaningPreserved 判成 false。
results 数组的顺序必须和输入的 items 顺序完全一致。`;

function buildUserPrompt(req: RewriteJudgeRequest): string {
  const itemsText = req.items
    .map(
      (item, i) =>
        `${i + 1}. 句式：${item.structureLabel}（${item.structureId}）\n   讲解：${item.structureHint}\n   官方例句：${item.structureExample}\n   学生改写：${item.studentAnswer || "(空白)"}`,
    )
    .join("\n\n");

  return `原句：${req.seedOpinion}\n中文意思：${req.seedGloss}\n\n待判断的改写：\n\n${itemsText}`;
}

function verdictOf(item: { structureUsed: boolean; grammatical: boolean; meaningPreserved: boolean }): "pass" | "partial" | "fail" {
  const passCount = [item.structureUsed, item.grammatical, item.meaningPreserved].filter(Boolean).length;
  if (passCount === 3) return "pass";
  if (passCount === 0) return "fail";
  return "partial";
}

// OpenAI 协议兼容的 provider：DeepSeek / Moonshot / 通义千问兼容模式等只要走 chat/completions + JSON 格式都能填 base URL 直接用。
export class OpenAIRewriteScoringProvider implements RewriteScoringProvider {
  constructor(
    private readonly apiKey: string,
    private readonly baseUrl: string = "https://api.openai.com/v1",
    private readonly model: string = "gpt-4o-mini",
  ) {}

  async judge(req: RewriteJudgeRequest): Promise<RewriteJudgeItem[]> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        response_format: { type: "json_object" },
        temperature: 0,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: buildUserPrompt(req) },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`AI scoring request failed: ${response.status}`);
    }

    const body = await response.json();
    const content = body.choices?.[0]?.message?.content;
    if (!content) throw new Error("AI scoring response missing content");

    const parsed = JSON.parse(content) as {
      results: Array<{
        structureId: string;
        structureUsed: boolean;
        structureNote: string;
        grammatical: boolean;
        grammarErrors?: GrammarErrorItem[];
        meaningPreserved: boolean;
        meaningNote: string;
        lexicalDiversity: { score: 0 | 1 | 2; note: string };
        connectorVariety: { used: string; isRepetitive: boolean; suggestion: string };
        band9Gap: { estimatedBand: string; gapNote: string };
      }>;
    };

    return parsed.results.map((r, i) => ({
      structureId: r.structureId,
      structureLabel: req.items[i]?.structureLabel ?? r.structureId,
      studentAnswer: req.items[i]?.studentAnswer ?? "",
      structureUsed: r.structureUsed,
      structureNote: r.structureNote,
      grammatical: r.grammatical,
      grammarErrors: r.grammarErrors ?? [],
      meaningPreserved: r.meaningPreserved,
      meaningNote: r.meaningNote,
      // DeepSeek 偶尔会在判断通过的题上省略这几项，兜底填默认值防止前端崩溃。
      lexicalDiversity: r.lexicalDiversity ?? { score: 0, note: "" },
      connectorVariety: r.connectorVariety ?? { used: "", isRepetitive: false, suggestion: "" },
      band9Gap: r.band9Gap ?? { estimatedBand: "", gapNote: "" },
      verdict: verdictOf(r),
    }));
  }
}

function buildProvider(): RewriteScoringProvider {
  const apiKey = process.env.REWRITE_SCORING_API_KEY;
  if (!apiKey) return new NoopRewriteScoringProvider();
  const baseUrl = process.env.REWRITE_SCORING_BASE_URL || "https://api.openai.com/v1";
  const model = process.env.REWRITE_SCORING_MODEL || "gpt-4o-mini";
  return new OpenAIRewriteScoringProvider(apiKey, baseUrl, model);
}

export async function scoreRewriteBatch(req: RewriteJudgeRequest): Promise<{ available: boolean; results: RewriteJudgeItem[] }> {
  const provider = buildProvider();
  if (provider instanceof NoopRewriteScoringProvider) {
    return { available: false, results: [] };
  }
  const results = await provider.judge(req);
  return { available: true, results };
}
