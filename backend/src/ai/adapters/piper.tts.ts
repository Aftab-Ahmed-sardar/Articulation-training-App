import { execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { ITTSProvider, TTSResult } from '../ports';
import { env } from '../../config/env';

const execFileAsync = promisify(execFile);

/**
 * Piper TTS CLI adapter.
 * Pipe text to stdin; write WAV to uploads for /media serving.
 *
 * Example:
 *   echo "Hello" | piper --model en_US-lessac-medium.onnx --output_file out.wav
 */
export class PiperTTSAdapter implements ITTSProvider {
  constructor(
    private readonly bin: string = env.PIPER_BIN,
    private readonly voiceModel: string = env.PIPER_VOICE_MODEL,
    private readonly uploadDir: string = env.uploadPath,
  ) {}

  async isAvailable(): Promise<boolean> {
    try {
      if (!fs.existsSync(this.voiceModel)) return false;
      await execFileAsync(this.bin, ['--help'], { timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  async synthesize(text: string): Promise<TTSResult> {
    if (!text.trim()) {
      throw new Error('Cannot synthesize empty text');
    }

    const fileName = `tts-${randomUUID()}.wav`;
    const filePath = path.join(this.uploadDir, fileName);

    await new Promise<void>((resolve, reject) => {
      const child = execFile(
        this.bin,
        ['--model', this.voiceModel, '--output_file', filePath],
        { timeout: 60_000 },
        (err) => {
          if (err) reject(err);
          else resolve();
        },
      );
      child.stdin?.write(text);
      child.stdin?.end();
    });

    if (!fs.existsSync(filePath)) {
      throw new Error(`Piper did not produce audio at ${filePath}`);
    }

    return {
      filePath,
      url: `/media/${fileName}`,
    };
  }
}

export const piperTTS = new PiperTTSAdapter();
