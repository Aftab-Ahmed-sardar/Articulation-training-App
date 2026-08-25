import { ITTSProvider, TTSResult } from '../ports';
import { piperTTS } from './piper.tts';
import { macSayTTS } from './macSay.tts';

/**
 * Tries Piper first, then macOS `say` so local Macs get TTS without Piper setup.
 */
export class CompositeTTSAdapter implements ITTSProvider {
  constructor(
    private readonly primary: ITTSProvider = piperTTS,
    private readonly fallback: ITTSProvider = macSayTTS,
  ) {}

  async isAvailable(): Promise<boolean> {
    return (await this.primary.isAvailable()) || (await this.fallback.isAvailable());
  }

  async synthesize(text: string): Promise<TTSResult> {
    if (await this.primary.isAvailable()) {
      try {
        return await this.primary.synthesize(text);
      } catch (err) {
        console.warn('[CompositeTTS] Piper failed, trying macOS say:', err);
      }
    }

    if (await this.fallback.isAvailable()) {
      return this.fallback.synthesize(text);
    }

    throw new Error('No TTS provider available (Piper and macOS say both offline)');
  }
}

export const compositeTTS = new CompositeTTSAdapter();
