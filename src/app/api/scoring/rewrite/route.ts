import { apiError, apiOk } from "@/server/http";
import { rewriteJudgeSchema } from "@/server/validation";
import { scoreRewriteBatch } from "@/server/scoring/rewrite-scoring";

// POST /api/scoring/rewrite —— 一次性把某个观点下所有句式卡的改写送去 AI 判卷。
export async function POST(request: Request) {
  try {
    const body = rewriteJudgeSchema.parse(await request.json());
    const result = await scoreRewriteBatch(body);
    return apiOk(result);
  } catch (error) {
    return apiError(error);
  }
}
