import { z } from 'zod';

export const createInterviewSchema = z.object({
  jobTitle: z.string().min(2).max(160).trim(),
  experienceLevel: z.string().min(1).max(80).trim(),
  language: z.string().min(2).max(40).trim().default('English'),
});

export const sessionIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type CreateInterviewDto = z.infer<typeof createInterviewSchema>;
