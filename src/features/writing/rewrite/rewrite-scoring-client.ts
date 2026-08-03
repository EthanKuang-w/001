import type { RewriteJudgeItem } from "@/server/scoring/rewrite-scoring";

export type RewriteJudgePayload = {
  seedOpinion: string;
  seedGloss: string;
  items: {
    structureId: string;
    structureLabel: string;
    structureHint: string;
    structureExample: string;
    studentAnswer: string;
  }[];
};

export type RewriteJudgeResponse = { available: boolean; results: RewriteJudgeItem[] };

export async function judgeRewrites(payload: RewriteJudgePayload): Promise<RewriteJudgeResponse> {
  const res = await fetch("/api/scoring/rewrite", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("AI 判卷请求失败");
  const { data } = await res.json();
  return data as RewriteJudgeResponse;
}
