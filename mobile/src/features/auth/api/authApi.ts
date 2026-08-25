import { api, ApiEnvelope } from '../../../core/api/client';
import { AuthResult, User } from '../../../core/types/auth';

async function unwrap<T>(promise: Promise<{ data: ApiEnvelope<T> }>): Promise<T> {
  const { data } = await promise;
  if (!data.success) {
    throw new Error(data.error.message);
  }
  return data.data;
}

export const authApi = {
  register(body: { email: string; password: string; name: string }) {
    return unwrap(api.post<ApiEnvelope<AuthResult>>('/auth/register', body));
  },

  login(body: { email: string; password: string }) {
    return unwrap(api.post<ApiEnvelope<AuthResult>>('/auth/login', body));
  },

  me() {
    return unwrap(api.get<ApiEnvelope<User>>('/auth/me'));
  },
};
