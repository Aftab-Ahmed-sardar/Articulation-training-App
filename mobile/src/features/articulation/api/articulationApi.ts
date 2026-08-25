import { api, ApiEnvelope } from '../../../core/api/client';
import {
  ArticulationCategory,
  AttemptResult,
  PracticeStartResult,
} from '../types/articulation.types';

async function unwrap<T>(promise: Promise<{ data: ApiEnvelope<T> }>): Promise<T> {
  const { data } = await promise;
  if (!data.success) {
    throw new Error(data.error.message);
  }
  return data.data;
}

export const articulationApi = {
  listCategories() {
    return unwrap(api.get<ApiEnvelope<ArticulationCategory[]>>('/articulation/categories'));
  },

  startSession(categoryId: number) {
    return unwrap(
      api.post<ApiEnvelope<PracticeStartResult>>('/articulation/sessions', { categoryId }),
    );
  },

  submitAttempt(sessionId: number, text: string) {
    return unwrap(
      api.post<ApiEnvelope<AttemptResult>>(`/articulation/sessions/${sessionId}/attempts`, {
        text,
      }),
    );
  },

  async submitAudioAttempt(sessionId: number, fileUri: string): Promise<AttemptResult> {
    const form = new FormData();
    const name = fileUri.split('/').pop() || 'attempt.m4a';
    const type = name.endsWith('.wav')
      ? 'audio/wav'
      : name.endsWith('.mp3')
        ? 'audio/mpeg'
        : 'audio/m4a';

    form.append('audio', {
      uri: fileUri,
      name,
      type,
    } as unknown as Blob);

    const { data } = await api.post<ApiEnvelope<AttemptResult>>(
      `/articulation/sessions/${sessionId}/attempts-audio`,
      form,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120_000,
      },
    );

    if (!data.success) {
      throw new Error(data.error.message);
    }
    return data.data;
  },

  replay(sessionId: number) {
    return unwrap(
      api.post<
        ApiEnvelope<{
          modelPrompt: string | null;
          modelAudioUrl: string | null;
          currentItem: { text: string };
        }>
      >(`/articulation/sessions/${sessionId}/replay`),
    );
  },

  endSession(sessionId: number) {
    return unwrap(api.post(`/articulation/sessions/${sessionId}/end`));
  },
};
