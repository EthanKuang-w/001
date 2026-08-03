// AI 判卷：检查学生的改写是否真的用对了目标句式、语法对不对、意思有没有跑偏。
// 没配置 API key 时不编造结果，调用方会拿到 available:false。

export type RewriteJudgeItem = {
  structureId: string;
  structureLabel: string;
  studentAnswer: string;
  structureUsed: boolean;
  grammatical: boolean;
  meaningPreserved: boolean;
  verdict: "pass" | "partial" | "fail";
  feedback: string;
  fixedExample?: string;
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

const SYSTEM_PROMPT = `你是一名雅思写作老师，专门检查学生是否正确地用指定句式改写了一句话。
针对每一条改写，依次判断三件事：
1. structureUsed：学生的句子是否真的具备这个句式的语法特征（不是意思对就行，必须真的用了这个结构）。
2. grammatical：句子本身语法是否正确、通顺。
3. meaningPreserved：改写后的意思是否和原句一致，没有跑偏、没有削弱或反转原观点。
只输出 JSON，不要任何多余文字，格式为：
{"results": [{"structureId": "...", "structureUsed": bool, "grammatical": bool, "meaningPreserved": bool, "feedback": "一句话中文点评", "fixedExample": "仅当三项不全对时给一个修改后的例子，否则给空字符串"}]}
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
        grammatical: boolean;
        meaningPreserved: boolean;
        feedback: string;
        fixedExample?: string;
      }>;
    };

    return parsed.results.map((r, i) => ({
      structureId: r.structureId,
      structureLabel: req.items[i]?.structureLabel ?? r.structureId,
      studentAnswer: req.items[i]?.studentAnswer ?? "",
      structureUsed: r.structureUsed,
      grammatical: r.grammatical,
      meaningPreserved: r.meaningPreserved,
      verdict: verdictOf(r),
      feedback: r.feedback,
      fixedExample: r.fixedExample || undefined,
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
