// Pure scoring/XP rules, kept separate from UI so they can move server-side
// unchanged once the real backend exists (see BACKEND_PLAN.md section 4).
// No hearts/streak logic here on purpose — both were dropped from scope.

export const XP_PER_KNOWN_VOCAB = 10;
export const XP_PER_CORRECT_TYPING = 10;
export const XP_PER_CORRECT_LISTENING = 15;
export const XP_PER_CORRECT_READING = 12;
export const XP_WRITING_TARGET_MET = 50;
export const XP_WRITING_TARGET_MISSED = 20;
export const XP_SPEAKING_FEEDBACK = 45;

export function writingXp(wordCount: number, targetWords: number): number {
  return wordCount >= targetWords ? XP_WRITING_TARGET_MET : XP_WRITING_TARGET_MISSED;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed.length ? trimmed.split(/\s+/).length : 0;
}

export function clampTargetBand(value: number): number {
  return Math.min(9, Math.max(5, Math.round(value * 10) / 10));
}
