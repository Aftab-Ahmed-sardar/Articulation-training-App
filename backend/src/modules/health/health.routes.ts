import { Router, Request, Response } from 'express';
import { sequelize } from '../../config/database';
import { env } from '../../config/env';
import { ok } from '../../shared/types/api';
import { probeAIProviders } from '../../ai/adapters';

const router = Router();

/**
 * Liveness + MySQL probe.
 */
router.get('/health', async (_req: Request, res: Response) => {
  let db: 'up' | 'down' = 'down';
  try {
    await sequelize.authenticate();
    db = 'up';
  } catch {
    db = 'down';
  }

  const status = db === 'up' ? 200 : 503;
  res.status(status).json(
    ok({
      status: db === 'up' ? 'ok' : 'degraded',
      service: 'ai-interview-coach-api',
      env: env.NODE_ENV,
      timestamp: new Date().toISOString(),
      dependencies: {
        mysql: db,
        ollama: env.OLLAMA_BASE_URL,
        model: env.OLLAMA_MODEL,
      },
    }),
  );
});

/**
 * Live probe of local AI binaries / services.
 * Safe for the Home screen — never throws; reports booleans.
 */
router.get('/health/ai', async (_req: Request, res: Response) => {
  const providers = await probeAIProviders();
  res.status(200).json(
    ok({
      providers: {
        llm: providers.llm,
        stt: providers.stt,
        tts: providers.tts,
      },
      labels: {
        llm: 'Ollama LLM',
        stt: 'Whisper STT',
        tts: 'Piper TTS',
      },
      config: {
        ollamaBaseUrl: env.OLLAMA_BASE_URL,
        ollamaModel: env.OLLAMA_MODEL,
        whisperBin: env.WHISPER_BIN,
        piperBin: env.PIPER_BIN,
      },
      timestamp: new Date().toISOString(),
    }),
  );
});

export default router;
