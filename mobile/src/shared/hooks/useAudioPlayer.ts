import { useCallback, useEffect, useRef, useState } from 'react';
import AudioRecorderPlayer, {
  type PlayBackType,
} from 'react-native-nitro-sound';
import { resolveMediaUrl } from '../../core/utils/mediaUrl';

export type PlayerState = 'idle' | 'loading' | 'playing' | 'paused';

/**
 * Plays coach / model TTS audio from /media URLs.
 * Uses the singleton Sound instance from react-native-nitro-sound.
 */
export function useAudioPlayer() {
  const onCompleteRef = useRef<(() => void) | null>(null);
  const [state, setState] = useState<PlayerState>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      AudioRecorderPlayer.stopPlayer().catch(() => undefined);
      AudioRecorderPlayer.removePlayBackListener();
      AudioRecorderPlayer.removePlaybackEndListener();
    };
  }, []);

  const stop = useCallback(async () => {
    try {
      await AudioRecorderPlayer.stopPlayer();
      AudioRecorderPlayer.removePlayBackListener();
      AudioRecorderPlayer.removePlaybackEndListener();
    } catch {
      // ignore
    }
    setState('idle');
  }, []);

  const play = useCallback(
    async (
      pathOrUrl: string | null | undefined,
      onComplete?: () => void,
    ): Promise<boolean> => {
      const url = resolveMediaUrl(pathOrUrl);
      onCompleteRef.current = onComplete ?? null;

      if (!url) {
        setState('idle');
        onComplete?.();
        return false;
      }

      setError(null);
      setState('loading');

      try {
        await stop();
        await AudioRecorderPlayer.startPlayer(url);
        setState('playing');

        const finish = () => {
          AudioRecorderPlayer.removePlayBackListener();
          AudioRecorderPlayer.removePlaybackEndListener();
          setState('idle');
          const cb = onCompleteRef.current;
          onCompleteRef.current = null;
          cb?.();
        };

        AudioRecorderPlayer.addPlaybackEndListener(() => {
          finish();
        });

        AudioRecorderPlayer.addPlayBackListener((e: PlayBackType) => {
          if (e.duration > 0 && e.currentPosition >= e.duration - 50) {
            AudioRecorderPlayer.stopPlayer().catch(() => undefined);
            finish();
          }
        });

        return true;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Playback failed';
        setError(message);
        setState('idle');
        onComplete?.();
        return false;
      }
    },
    [stop],
  );

  return {
    state,
    isPlaying: state === 'playing' || state === 'loading',
    error,
    play,
    stop,
  };
}
