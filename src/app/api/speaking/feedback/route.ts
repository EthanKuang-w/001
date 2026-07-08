import { scoreSpeaking } from "@/server/scoring/speaking-scoring";
import { apiError, apiOk } from "@/server/http";
import { speakingFeedbackSchema } from "@/server/validation";

export async function POST(request: Request) {
  try {
    const input = speakingFeedbackSchema.parse(await request.json());
    return apiOk(await scoreSpeaking(input));
  } catch (error) {
    return apiError(error);
  }
}
