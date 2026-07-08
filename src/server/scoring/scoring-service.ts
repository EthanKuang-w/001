import { clampTargetBand } from "@/lib/scoring";
import { SCORING_INFO } from "@/data/content";

let demoTargetBand = 7.0;

export async function getScoringOverview() {
  return {
    targetBand: demoTargetBand,
    criteria: SCORING_INFO,
  };
}

export async function updateTargetBand(nextBand: number) {
  demoTargetBand = clampTargetBand(nextBand);
  return { targetBand: demoTargetBand };
}
