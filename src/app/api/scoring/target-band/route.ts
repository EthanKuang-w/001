import { updateTargetBand } from "@/server/scoring/scoring-service";
import { apiError, apiOk } from "@/server/http";
import { targetBandSchema } from "@/server/validation";

export async function PATCH(request: Request) {
  try {
    const input = targetBandSchema.parse(await request.json());
    return apiOk(await updateTargetBand(input.targetBand));
  } catch (error) {
    return apiError(error);
  }
}
