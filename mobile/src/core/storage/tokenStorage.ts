import AsyncStorage from '@react-native-async-storage/async-storage';

const ACCESS_TOKEN_KEY = '@aic/access_token';

/**
 * Persists JWT securely enough for local learning builds.
 * Swap to react-native-keychain for production hardening later.
 */
export const tokenStorage = {
  async getAccessToken(): Promise<string | null> {
    return AsyncStorage.getItem(ACCESS_TOKEN_KEY);
  },

  async setAccessToken(token: string): Promise<void> {
    await AsyncStorage.setItem(ACCESS_TOKEN_KEY, token);
  },

  async clear(): Promise<void> {
    await AsyncStorage.removeItem(ACCESS_TOKEN_KEY);
  },
};
