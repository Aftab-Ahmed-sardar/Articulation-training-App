/**
 * AI provider ports (interfaces).
 * Concrete adapters live in ../adapters — swap without changing services.
 */

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMOptions {
  temperature?: number;
  /** Request JSON-mode style output when the model supports it. */
  json?: boolean;
}

export interface LLMResponse {
  content: string;
  model: string;
  raw?: unknown;
}

export interface ILLMProvider {
  chat(messages: ChatMessage[], options?: LLMOptions): Promise<LLMResponse>;
  isAvailable(): Promise<boolean>;
}

export interface STTResult {
  text: string;
  language?: string;
  durationSec?: number;
}

export interface ISTTProvider {
  transcribe(audioPath: string, language?: string): Promise<STTResult>;
  isAvailable(): Promise<boolean>;
}

export interface TTSResult {
  filePath: string;
  /** Public URL path under /media */
  url: string;
}

export interface ITTSProvider {
  synthesize(text: string, voiceId?: string): Promise<TTSResult>;
  isAvailable(): Promise<boolean>;
}
