import { getHomeSummary } from "@/server/progress/home-service";
import { apiError, apiOk } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return apiOk(await getHomeSummary());
  } catch (error) {
    return apiError(error);
  }
}