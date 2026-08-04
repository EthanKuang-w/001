import { apiError, apiOk } from "@/server/http";
import { rewriteJudgeSchema } from "@/server/validation";
import { scoreRewriteBatch, type RewriteJudgeRequest, type RewriteJudgeItem } from "@/server/scoring/rewrite-scoring";
import { getCurrentUserId } from "@/server/auth/current-user";
import { readState, writeState } from "@/server/state/state-service";

const WRITING_SUBMISSIONS_KEY = "progress:writing-submissions";
const MAX_SUBMISSIONS = 30;

// POST /api/scoring/rewrite —— 一次性把某个观点下所有句式卡的改写送去 AI 判卷。
export async function POST(request: Request) {
  try {
    const body = rewriteJudgeSchema.parse(await request.json());
    const result = await scoreRewriteBatch(body);
    await saveSubmission(body, result);
    return apiOk(result);
  } catch (error) {
    return apiError(error);
  }
}

// 存一份提交记录（学生答案 + AI 判卷结果），管理员在"用户进度"里能看到。
async function saveSubmission(
  request: RewriteJudgeRequest,
  result: { available: boolean; results: RewriteJudgeItem[] }
) {
  if (!result.available) return;
  const userId = getCurrentUserId();
  const existing = (await readState<unknown[]>(WRITING_SUBMISSIONS_KEY, userId)) ?? [];
  const entry = {
    submittedAt: new Date().toISOString(),
    seedOpinion: request.seedOpinion,
    seedGloss: request.seedGloss,
    items: result.results,
  };
  const next = [entry, ...existing].slice(0, MAX_SUBMISSIONS);
  await writeState(WRITING_SUBMISSIONS_KEY, next, userId);
}
