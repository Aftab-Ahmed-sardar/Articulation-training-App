import { execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { ITTSProvider, TTSResult } from '../ports';
import { env } from '../../config/env';

const execFileAsync = promisify(execFile);

/**
 * macOS built-in `say` TTS fallback (free, no Piper install needed).
 * Writes AIFF then converts to WAV via `afconvert` for broad mobile playback.
 */
export class MacSayTTSAdapter implements ITTSProvider {
  constructor(
    private readonly uploadDir: string = env.uploadPath,
    private readonly voice = process.env.MAC_SAY_VOICE || 'Samantha',
  ) {}

  async isAvailable(): Promise<boolean> {
    if (process.platform !== 'darwin') return false;
    try {
      await execFileAsync('say', ['-v', '?'], { timeout: 5000 });
      // afconvert --help exits non-zero on some macOS versions; existence is enough
      await execFileAsync('which', ['afconvert'], { timeout: 3000 });
      return true;
    } catch {
      return false;
    }
  }

  async synthesize(text: string): Promise<TTSResult> {
    if (!text.trim()) {
      throw new Error('Cannot synthesize empty text');
    }

    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }

    const id = randomUUID();
    const aiffPath = path.join(this.uploadDir, `tts-${id}.aiff`);
    const wavName = `tts-${id}.wav`;
    const wavPath = path.join(this.uploadDir, wavName);

    // `say -o` writes AIFF; keep utterance length reasonable for coaching prompts
    const spoken = text.length > 800 ? `${text.slice(0, 800)}…` : text;

    await execFileAsync('say', ['-v', this.voice, '-o', aiffPath, spoken], {
      timeout: 60_000,
      maxBuffer: 2 * 1024 * 1024,
    });

    await execFileAsync(
      'afconvert',
      ['-f', 'WAVE', '-d', 'LEI16@22050', aiffPath, wavPath],
      { timeout: 30_000 },
    );

    try {
      fs.unlinkSync(aiffPath);
    } catch {
      // ignore cleanup errors
    }

    if (!fs.existsSync(wavPath)) {
      throw new Error('macOS say/afconvert did not produce WAV audio');
    }

    return {
      filePath: wavPath,
      url: `/media/${wavName}`,
    };
  }
}

export const macSayTTS = new MacSayTTSAdapter();
