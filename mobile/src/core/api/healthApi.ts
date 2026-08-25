import { api, ApiEnvelope } from '../api/client';

export interface AiHealthProviders {
  llm: boolean;
  stt: boolean;
  tts: boolean;
}

export interface AiHealthResponse {
  providers: AiHealthProviders;
  labels: {
    llm: string;
    stt: string;
    tts: string;
  };
  config: {
    ollamaBaseUrl: string;
    ollamaModel: string;
    whisperBin: string;
    piperBin: string;
  };
  timestamp: string;
}

export async function fetchAiHealth(): Promise<AiHealthResponse | null> {
  try {
    const { data } = await api.get<ApiEnvelope<AiHealthResponse>>('/health/ai', {
      timeout: 8000,
    });
    if (!data.success) return null;
    return data.data;
  } catch {
    return null;
  }
}
