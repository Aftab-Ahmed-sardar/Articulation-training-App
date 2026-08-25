import { useCallback, useEffect, useState } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import AudioRecorderPlayer, {
  AudioEncoderAndroidType,
  AudioSourceAndroidType,
  AVEncoderAudioQualityIOSType,
  OutputFormatAndroidType,
  type RecordBackType,
} from 'react-native-nitro-sound';

export type RecorderState = 'idle' | 'recording' | 'stopping';

/**
 * Microphone recorder for interview / articulation answers.
 *
 * IMPORTANT: Do not pass a relative filename to startRecorder on iOS —
 * Nitro resolves it outside the sandbox ("Directory is not writable").
 * Omitting the URI lets the native module write into Documents.
 */
export function useAudioRecorder() {
  const [state, setState] = useState<RecorderState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [metering, setMetering] = useState(0);

  useEffect(() => {
    return () => {
      AudioRecorderPlayer.stopRecorder().catch(() => undefined);
      AudioRecorderPlayer.removeRecordBackListener();
    };
  }, []);

  const ensurePermission = useCallback(async (): Promise<boolean> => {
    if (Platform.OS !== 'android') return true;
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      {
        title: 'Microphone permission',
        message: 'Interview Coach needs the mic to capture your spoken answers.',
        buttonPositive: 'Allow',
      },
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  }, []);

  const start = useCallback(async () => {
    setError(null);
    const ok = await ensurePermission();
    if (!ok) {
      setError('Microphone permission denied');
      return false;
    }

    try {
      // Stop any playback first — same singleton owns record + play.
      try {
        await AudioRecorderPlayer.stopPlayer();
        AudioRecorderPlayer.removePlayBackListener();
        AudioRecorderPlayer.removePlaybackEndListener();
      } catch {
        // ignore
      }

      // uri must be omitted (or an absolute sandbox path). Relative paths fail on iOS.
      await AudioRecorderPlayer.startRecorder(
        undefined,
        {
          AudioEncoderAndroid: AudioEncoderAndroidType.AAC,
          AudioSourceAndroid: AudioSourceAndroidType.MIC,
          AVEncoderAudioQualityKeyIOS: AVEncoderAudioQualityIOSType.high,
          AVNumberOfChannelsKeyIOS: 1,
          AVFormatIDKeyIOS: 'aac',
          OutputFormatAndroid: OutputFormatAndroidType.AAC_ADTS,
        },
        true,
      );

      AudioRecorderPlayer.addRecordBackListener((e: RecordBackType) => {
        setMetering(e.currentMetering ?? 0);
      });

      setState('recording');
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not start recording';
      setError(
        message.includes('permission')
          ? 'Microphone permission denied. Enable it in Settings → Interview Coach.'
          : message,
      );
      setState('idle');
      return false;
    }
  }, [ensurePermission]);

  const stop = useCallback(async (): Promise<string | null> => {
    if (state !== 'recording') return null;
    setState('stopping');
    try {
      const uri = await AudioRecorderPlayer.stopRecorder();
      AudioRecorderPlayer.removeRecordBackListener();
      setState('idle');
      // Normalize file:// prefix for FormData uploads
      if (!uri) return null;
      return uri.startsWith('file://') ? uri : `file://${uri}`;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not stop recording';
      setError(message);
      setState('idle');
      return null;
    }
  }, [state]);

  return {
    state,
    isRecording: state === 'recording',
    error,
    metering,
    start,
    stop,
  };
}
