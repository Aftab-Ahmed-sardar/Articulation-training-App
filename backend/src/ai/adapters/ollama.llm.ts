import { ChatMessage, ILLMProvider, LLMOptions, LLMResponse } from '../ports';
import { env } from '../../config/env';

/**
 * Ollama HTTP adapter for local Llama 3.1 / Qwen models.
 * Docs: https://github.com/ollama/ollama/blob/main/docs/api.md
 */
export class OllamaLLMAdapter implements ILLMProvider {
  constructor(
    private readonly baseUrl: string = env.OLLAMA_BASE_URL,
    private readonly model: string = env.OLLAMA_MODEL,
  ) {}

  async isAvailable(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/api/tags`);
      return res.ok;
    } catch {
      return false;
    }
  }

  async chat(messages: ChatMessage[], options: LLMOptions = {}): Promise<LLMResponse> {
    const res = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.model,
        messages,
        stream: false,
        format: options.json ? 'json' : undefined,
        options: {
          temperature: options.temperature ?? 0.4,
        },
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Ollama chat failed (${res.status}): ${body}`);
    }

    const data = (await res.json()) as {
      message?: { content?: string };
      model?: string;
    };

    return {
      content: data.message?.content ?? '',
      model: data.model ?? this.model,
      raw: data,
    };
  }
}

export const ollamaLLM = new OllamaLLMAdapter();
