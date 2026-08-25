import { z } from 'zod';

export const startSessionSchema = z.object({
  categoryId: z.coerce.number().int().positive(),
});

export const attemptSchema = z.object({
  text: z.string().min(1).max(500),
  audioUrl: z.string().max(512).optional(),
});

export type StartSessionDto = z.infer<typeof startSessionSchema>;
export type AttemptDto = z.infer<typeof attemptSchema>;
