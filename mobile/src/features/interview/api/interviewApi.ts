import { api, ApiEnvelope } from '../../../core/api/client';
import {
  AnswerResult,
  InterviewSetup,
  SessionDetail,
  InterviewSession,
} from '../types/interview.types';

async function unwrap<T>(promise: Promise<{ data: ApiEnvelope<T> }>): Promise<T> {
  const { data } = await promise;
  if (!data.success) {
    throw new Error(data.error.message);
  }
  return data.data;
}

export const interviewApi = {
  create(body: InterviewSetup) {
    return unwrap(api.post<ApiEnvelope<SessionDetail>>('/interviews', body));
  },

  list() {
    return unwrap(api.get<ApiEnvelope<InterviewSession[]>>('/interviews'));
  },

  getOne(id: number) {
    return unwrap(api.get<ApiEnvelope<SessionDetail>>(`/interviews/${id}`));
  },

  answerText(id: number, text: string) {
    return unwrap(
      api.post<ApiEnvelope<AnswerResult>>(`/interviews/${id}/answer`, { text }),
    );
  },

  /**
   * Upload recorded audio; server runs Whisper STT then the interview coach.
   */
  async answerAudio(id: number, fileUri: string): Promise<AnswerResult & { transcript?: string }> {
    const form = new FormData();
    const name = fileUri.split('/').pop() || 'answer.m4a';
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

    const { data } = await api.post<ApiEnvelope<AnswerResult & { transcript?: string }>>(
      `/interviews/${id}/answer-audio`,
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

  end(id: number) {
    return unwrap(api.post<ApiEnvelope<SessionDetail>>(`/interviews/${id}/end`));
  },

  getReport(sessionId: number) {
    return unwrap(
      api.get<
        ApiEnvelope<{
          sessionId: number;
          overallScore: number;
          scores: {
            communication: number;
            grammar: number;
            pronunciation: number;
            articulation: number;
            confidence: number;
            fluency: number;
            technicalKnowledge: number;
          };
          strengths: string[];
          weaknesses: string[];
          suggestedPractice: string[];
        }>
      >(`/reports/${sessionId}`),
    );
  },
};
