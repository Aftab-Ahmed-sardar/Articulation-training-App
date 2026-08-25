import { z } from 'zod';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

/**
 * Validated environment configuration.
 * Fails fast at boot if required values are missing or invalid.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  HOST: z.string().default('0.0.0.0'),

  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_NAME: z.string().min(1),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().optional().default(''),

  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().default('7d'),

  OLLAMA_BASE_URL: z.string().url(),
  OLLAMA_MODEL: z.string().min(1),

  WHISPER_BIN: z.string().min(1),
  WHISPER_MODEL: z.string().default('base'),
  WHISPER_LANGUAGE: z.string().default('en'),

  PIPER_BIN: z.string().min(1),
  PIPER_VOICE_MODEL: z.string().min(1),

  UPLOAD_DIR: z.string().default('uploads'),
  MAX_AUDIO_MB: z.coerce.number().positive().default(15),

  CORS_ORIGINS: z.string().default('http://localhost:8081'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const data = parsed.data;

export const env = {
  ...data,
  isDev: data.NODE_ENV === 'development',
  uploadPath: path.resolve(process.cwd(), data.UPLOAD_DIR),
  corsOrigins: data.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean),
} as const;

export type Env = typeof env;
