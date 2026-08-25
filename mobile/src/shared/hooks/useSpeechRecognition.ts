import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import Voice, {
  type SpeechResultsEvent,
  type SpeechErrorEvent,
} from '@react-native-voice/voice';

const SIMULATOR_HINT =
  'Speech recognition isn’t available on the iOS Simulator. Type your answer below (works on a real iPhone).';

function friendlySpeechError(raw: string): { message: string; fatal: boolean } {
  const text = raw.toLowerCase();
  // iOS code 300 / "Failed to initialize recognizer" — common on Simulator
  if (
    text.includes('300') ||
    text.includes('initialize recognizer') ||
    text.includes('recognizer')
  ) {
    return { message: SIMULATOR_HINT, fatal: true };
  }
  if (text.includes('permission') || text.includes('denied') || text.includes('not authorized')) {
    return {
      message: 'Microphone / Speech permission denied. Enable it in Settings, or type your answer.',
      fatal: true,
    };
  }
  if (text.includes('cancel') || text.includes('abort')) {
    return { message: '', fatal: false };
  }
  return { message: raw, fatal: false };
}

/**
 * On-device speech recognition (Apple/Google).
 * On iOS Simulator this often fails with error 300 — callers should fall back to typing.
 */
export function useSpeechRecognition() {
  const [listening, setListening] = useState(false);
  const [partial, setPartial] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [available, setAvailable] = useState(true);
  const finalRef = useRef('');

  useEffect(() => {
    Voice.onSpeechStart = () => setListening(true);
    Voice.onSpeechEnd = () => setListening(false);
    Voice.onSpeechResults = (e: SpeechResultsEvent) => {
      const text = e.value?.[0] ?? '';
      if (text) {
        finalRef.current = text;
        setPartial(text);
      }
    };
    Voice.onSpeechPartialResults = (e: SpeechResultsEvent) => {
      const text = e.value?.[0] ?? '';
      if (text) setPartial(text);
    };
    Voice.onSpeechError = (e: SpeechErrorEvent) => {
      const raw = e.error?.message ?? String(e.error?.code ?? 'Speech recognition failed');
      const mapped = friendlySpeechError(raw);
      if (mapped.message) {
        setError(mapped.message);
      }
      if (mapped.fatal) {
        setAvailable(false);
      }
      setListening(false);
    };

    Voice.isAvailable()
      .then((v) => setAvailable(!!v))
      .catch(() => setAvailable(false));

    return () => {
      Voice.destroy().then(Voice.removeAllListeners).catch(() => undefined);
    };
  }, []);

  const start = useCallback(async () => {
    setError(null);
    setPartial('');
    finalRef.current = '';
    if (!available) {
      setError(SIMULATOR_HINT);
      return false;
    }
    try {
      await Voice.start(Platform.OS === 'ios' ? 'en-US' : 'en-US');
      setListening(true);
      return true;
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Could not start recognition';
      const mapped = friendlySpeechError(raw);
      setError(mapped.message || SIMULATOR_HINT);
      setListening(false);
      if (mapped.fatal) setAvailable(false);
      return false;
    }
  }, [available]);

  const stop = useCallback(async (): Promise<string | null> => {
    try {
      await Voice.stop();
    } catch {
      // ignore
    }
    setListening(false);
    await new Promise<void>((resolve) => {
      setTimeout(() => resolve(), 300);
    });
    const text = (finalRef.current || partial).trim();
    return text || null;
  }, [partial]);

  const cancel = useCallback(async () => {
    try {
      await Voice.cancel();
    } catch {
      // ignore
    }
    setListening(false);
    setPartial('');
    finalRef.current = '';
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    available,
    listening,
    partial,
    error,
    start,
    stop,
    cancel,
    clearError,
  };
}
