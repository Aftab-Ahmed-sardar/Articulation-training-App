import { execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import { ISTTProvider, STTResult } from '../ports';
import { env } from '../../config/env';

const execFileAsync = promisify(execFile);

/**
 * Whisper CLI adapter.
 * Expects `whisper` (openai-whisper) on PATH, or set WHISPER_BIN to whisper.cpp binary.
 *
 * openai-whisper usage:
 *   whisper audio.wav --model base --language en --output_format txt --output_dir <dir>
 */
export class WhisperSTTAdapter implements ISTTProvider {
  constructor(
    private readonly bin: string = env.WHISPER_BIN,
    private readonly model: string = env.WHISPER_MODEL,
  ) {}

  async isAvailable(): Promise<boolean> {
    try {
      await execFileAsync(this.bin, ['--help'], { timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  async transcribe(audioPath: string, language = env.WHISPER_LANGUAGE): Promise<STTResult> {
    if (!fs.existsSync(audioPath)) {
      throw new Error(`Audio file not found: ${audioPath}`);
    }

    const outDir = path.dirname(audioPath);
    const baseName = path.basename(audioPath, path.extname(audioPath));

    await execFileAsync(
      this.bin,
      [
        audioPath,
        '--model',
        this.model,
        '--language',
        language,
        '--output_format',
        'txt',
        '--output_dir',
        outDir,
      ],
      { timeout: 120_000, maxBuffer: 10 * 1024 * 1024 },
    );

    const txtPath = path.join(outDir, `${baseName}.txt`);
    if (!fs.existsSync(txtPath)) {
      throw new Error(`Whisper did not produce transcript at ${txtPath}`);
    }

    const text = fs.readFileSync(txtPath, 'utf8').trim();
    return { text, language };
  }
}

export const whisperSTT = new WhisperSTTAdapter();
