import { getScoringOverview } from "@/server/scoring/scoring-service";
import { apiError, apiOk } from "@/server/http";

export async function GET() {
  try {
    return apiOk(await getScoringOverview());
  } catch (error) {
    return apiError(error);
  }
}
