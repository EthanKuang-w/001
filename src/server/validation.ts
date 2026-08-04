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

export const signupSchema = z.object({
  email: z.string().trim().email().max(200),
  password: z.string().min(6).max(100),
});

// 登录标识不强制邮箱格式：管理员用固定用户名 "admin" 登录，学生用注册时的邮箱。
export const loginSchema = z.object({
  email: z.string().trim().min(1).max(200),
  password: z.string().min(1).max(100),
});

export const rewriteJudgeSchema = z.object({
  seedOpinion: z.string().min(1),
  seedGloss: z.string().min(1),
  items: z
    .array(
      z.object({
        structureId: z.string().min(1),
        structureLabel: z.string().min(1),
        structureHint: z.string(),
        structureExample: z.string(),
        studentAnswer: z.string(),
      }),
    )
    .min(1),
});
