import { SPEAKING_FEEDBACK_MOCK } from "@/data/content";
import { XP_SPEAKING_FEEDBACK } from "@/lib/scoring";

export interface SpeakingScoringProvider {
  score(input: { audioUrl: string; durationSec: number }): Promise<{
    band: number;
    subscores: { label: string; score: number }[];
    tips: string[];
    isMock: boolean;
  }>;
}

export class MockSpeakingScoringProvider implements SpeakingScoringProvider {
  async score(_input: { audioUrl: string; durationSec: number }) {
    return { ...SPEAKING_FEEDBACK_MOCK, isMock: true };
  }
}

const provider = new MockSpeakingScoringProvider();

export async function scoreSpeaking(input: { audioUrl: string; durationSec: number }) {
  const feedback = await provider.score(input);
  return {
    ...feedback,
    xpAwarded: XP_SPEAKING_FEEDBACK,
  };
}
