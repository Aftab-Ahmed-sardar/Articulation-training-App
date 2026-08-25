import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import Tts from 'react-native-tts';

/**
 * Safe stop — iOS requires an explicit BOOL (undefined crashes New Architecture).
 */
async function safeStop() {
  try {
    if (Platform.OS === 'ios') {
      await Tts.stop(false);
    } else {
      await Tts.stop();
    }
  } catch {
    // ignore — nothing speaking / bridge quirks
  }
}

/**
 * On-device TTS (iOS AVSpeech / Android TextToSpeech).
 * Includes workarounds for react-native-tts + RN New Architecture BOOL marshalling.
 */
export function useOnDeviceTts() {
  const [speaking, setSpeaking] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const onDoneRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let mounted = true;

    const finish = () => {
      if (!mounted) return;
      setSpeaking(false);
      const cb = onDoneRef.current;
      onDoneRef.current = null;
      cb?.();
    };

    const subStart = Tts.addEventListener('tts-start', () => {
      if (mounted) setSpeaking(true);
    });
    const subFinish = Tts.addEventListener('tts-finish', finish);
    const subCancel = Tts.addEventListener('tts-cancel', finish);

    (async () => {
      try {
        await Tts.getInitStatus();
        await Tts.setDefaultLanguage('en-US');
        // Pass explicit skipTransform=false to avoid BOOL* bridge crash on iOS
        await Tts.setDefaultRate(0.48, false);
        if (mounted) setReady(true);
      } catch (err) {
        if (mounted) {
          setReady(true);
          setError(err instanceof Error ? err.message : 'TTS init warning');
        }
      }
    })();

    return () => {
      mounted = false;
      onDoneRef.current = null;
      // Prefer subscription.remove() over removeAllListeners when available
      try {
        subStart?.remove?.();
        subFinish?.remove?.();
        subCancel?.remove?.();
      } catch {
        Tts.removeAllListeners('tts-start');
        Tts.removeAllListeners('tts-finish');
        Tts.removeAllListeners('tts-cancel');
      }
      void safeStop();
    };
  }, []);

  const speak = useCallback(async (text: string, onDone?: () => void) => {
    const cleaned = text.trim();
    if (!cleaned) {
      onDone?.();
      return false;
    }
    setError(null);
    onDoneRef.current = onDone ?? null;
    try {
      await safeStop();
      await Tts.speak(cleaned);
      setSpeaking(true);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not speak');
      setSpeaking(false);
      onDoneRef.current = null;
      onDone?.();
      return false;
    }
  }, []);

  const stop = useCallback(async () => {
    onDoneRef.current = null;
    await safeStop();
    setSpeaking(false);
  }, []);

  return { ready, speaking, error, speak, stop };
}
