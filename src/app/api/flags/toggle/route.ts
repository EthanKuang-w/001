import { toggleNeedExplainFlag } from "@/server/messages/flags-service";
import { apiError, apiOk } from "@/server/http";
import { flagToggleSchema } from "@/server/validation";

export async function POST(request: Request) {
  try {
    const input = flagToggleSchema.parse(await request.json());
    return apiOk(await toggleNeedExplainFlag(input));
  } catch (error) {
    return apiError(error);
  }
}
