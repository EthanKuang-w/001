import { z } from "zod";

export const practiceSkillSchema = z.enum(["vocab", "typing", "listening", "reading", "writing", "speaking"]);

export const targetBandSchema = z.object({
  targetBand: z.number().min(5).max(9),
});

export const flagToggleSchema = z.object({
  skill: practiceSkillSchema,
  num: z.union([z.string(), z.number()]),
  label: z.string().min(1),
  text: z.string().min(1),
});

export const speakingFeedbackSchema = z.object({
  audioUrl: z.string().min(1),
  durationSec: z.number().int().min(0),
});

export const stateWriteSchema = z.object({
  key: z.string().min(1).max(200),
  value: z.unknown(),
});
