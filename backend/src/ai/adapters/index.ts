import { ollamaLLM } from './ollama.llm';
import { whisperSTT } from './whisper.stt';
import { compositeTTS } from './composite.tts';
import { ILLMProvider, ISTTProvider, ITTSProvider } from '../ports';

/**
 * Composition root for AI providers.
 * TTS: Piper → macOS `say` fallback (works out of the box on this Mac).
 */
export const aiProviders: {
  llm: ILLMProvider;
  stt: ISTTProvider;
  tts: ITTSProvider;
} = {
  llm: ollamaLLM,
  stt: whisperSTT,
  tts: compositeTTS,
};

export async function probeAIProviders(): Promise<Record<string, boolean>> {
  const [llm, stt, tts] = await Promise.all([
    aiProviders.llm.isAvailable(),
    aiProviders.stt.isAvailable(),
    aiProviders.tts.isAvailable(),
  ]);
  return { llm, stt, tts };
}
