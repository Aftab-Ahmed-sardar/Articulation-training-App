import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../../../shared/components/AppButton';
import { AppTextField } from '../../../shared/components/AppTextField';
import { HoldToTalkButton } from '../../../shared/components/HoldToTalkButton';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/redux';
import { useAudioPlayer } from '../../../shared/hooks/useAudioPlayer';
import { useOnDeviceTts } from '../../../shared/hooks/useOnDeviceTts';
import { useSpeechRecognition } from '../../../shared/hooks/useSpeechRecognition';
import {
  clearArticulationError,
  continueAfterFeedback,
  resetArticulation,
  submitPracticeAttempt,
} from '../store/articulationSlice';
import { colors, spacing, typography } from '../../../core/theme';
import type { AppStackParamList } from '../../../app/navigation/types';

type Props = NativeStackScreenProps<AppStackParamList, 'ArticulationSession'>;

/**
 * Practice loop: play model (server audio or on-device TTS),
 * hold-to-talk via on-device speech recognition, typed fallback.
 */
export function ArticulationSessionScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const {
    status,
    category,
    currentItem,
    currentIndex,
    totalItems,
    modelPrompt,
    modelAudioUrl,
    coachAudioUrl,
    latestFeedback,
    shouldRetry,
    completed,
    error,
    passCount,
    attemptCount,
  } = useAppSelector((s) => s.articulation);

  const [attempt, setAttempt] = useState('');
  const [localHint, setLocalHint] = useState<string | null>(null);
  const player = useAudioPlayer();
  const tts = useOnDeviceTts();
  const speech = useSpeechRecognition();

  useEffect(() => {
    if (speech.error) {
      setLocalHint(speech.error);
    }
  }, [speech.error]);

  useEffect(() => {
    if (status === 'completed' && !latestFeedback) {
      navigation.replace('ArticulationSummary');
    }
  }, [status, latestFeedback, navigation]);

  const speakModel = async (text: string, audioUrl: string | null | undefined) => {
    if (audioUrl) {
      const played = await player.play(audioUrl);
      if (played) return;
    }
    await tts.speak(text);
  };

  // Auto-play target word when ready
  useEffect(() => {
    if (status === 'ready' && currentItem) {
      speakModel(currentItem.text, modelAudioUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, currentItem?.id, modelAudioUrl]);

  // Speak coach feedback
  useEffect(() => {
    if ((status === 'feedback' || status === 'completed') && latestFeedback) {
      speakModel(latestFeedback.spokenReply, coachAudioUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, coachAudioUrl, latestFeedback?.spokenReply]);

  const onSubmitText = () => {
    if (!attempt.trim()) return;
    const text = attempt.trim();
    setAttempt('');
    setLocalHint(null);
    dispatch(clearArticulationError());
    dispatch(submitPracticeAttempt(text));
  };

  const onHoldStart = async () => {
    if (status !== 'ready') return;
    setLocalHint(null);
    speech.clearError();
    dispatch(clearArticulationError());

    if (!speech.available) {
      setLocalHint(
        'Speech recognition isn’t available on Simulator. Type the word below — or test on a real iPhone.',
      );
      return;
    }

    const ok = await speech.start();
    if (!ok) {
      setLocalHint(
        'Couldn’t start speech recognition. Type the word below (Simulator often blocks this).',
      );
    }
  };

  const onHoldEnd = async () => {
    if (!speech.listening && !speech.available) return;
    const transcript = await speech.stop();
    if (!transcript) {
      setLocalHint('No speech captured — type the word below.');
      return;
    }
    setAttempt(transcript);
    setLocalHint(null);
    speech.clearError();
    dispatch(submitPracticeAttempt(transcript));
  };

  const onContinue = () => {
    tts.stop();
    player.stop();
    if (completed) {
      navigation.replace('ArticulationSummary');
      return;
    }
    dispatch(continueAfterFeedback());
  };

  const onExit = () => {
    tts.stop();
    player.stop();
    speech.cancel();
    dispatch(resetArticulation());
    navigation.popToTop();
  };

  const onReplayModel = async () => {
    if (!currentItem) return;
    setLocalHint(null);
    // Interrupt any in-progress audio so replay always works
    await tts.stop();
    await player.stop();
    try {
      await speakModel(currentItem.text, modelAudioUrl);
    } catch {
      setLocalHint('Couldn’t play model audio. Check device volume.');
    }
  };

  const isBusyAudio = player.isPlaying || tts.speaking;
  const canTalk = status === 'ready' && !speech.listening;

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Text style={styles.category}>{category?.title ?? 'Practice'}</Text>
        <Text style={styles.progress}>
          Word {Math.min(currentIndex + 1, Math.max(totalItems, 1))} of {totalItems}
          {attemptCount ? ` · ${passCount} passed` : ''}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {currentItem ? (
          <View style={styles.targetCard}>
            <Text style={styles.targetLabel}>Say this</Text>
            <Text style={styles.targetText}>{currentItem.text}</Text>
            {currentItem.ipa ? <Text style={styles.ipa}>{currentItem.ipa}</Text> : null}
            {modelPrompt ? <Text style={styles.prompt}>{modelPrompt}</Text> : null}
            <AppButton
              title={isBusyAudio ? 'Playing… (tap to replay)' : 'Play model pronunciation'}
              variant="ghost"
              onPress={onReplayModel}
              style={styles.playBtn}
            />
            {player.error || tts.error ? (
              <Text style={styles.hint}>
                {player.error ?? tts.error}
                {' — on-device voice still tries to speak the word.'}
              </Text>
            ) : null}
          </View>
        ) : null}

        {status !== 'feedback' && status !== 'completed' && currentItem ? (
          <View style={styles.tipBox}>
            <Text style={styles.tipTitle}>Mouth position</Text>
            <Text style={styles.tipBody}>{currentItem.tipMouthPosition}</Text>
            {currentItem.exampleSentence ? (
              <Text style={styles.example}>Ex: {currentItem.exampleSentence}</Text>
            ) : null}
          </View>
        ) : null}

        {(status === 'feedback' || status === 'completed') && latestFeedback ? (
          <View
            style={[
              styles.feedbackCard,
              latestFeedback.passed ? styles.feedbackPass : styles.feedbackRetry,
            ]}>
            <Text style={styles.score}>Score {latestFeedback.score}</Text>
            <Text style={styles.feedbackNotes}>{latestFeedback.coachingNotes}</Text>
            <Text style={styles.tipTitle}>Mouth position</Text>
            <Text style={styles.tipBody}>{latestFeedback.mouthPositionTip}</Text>
            <Text style={styles.spoken}>{latestFeedback.spokenReply}</Text>
            <AppButton
              title={
                completed ? 'View summary' : shouldRetry ? 'Try again' : 'Next word'
              }
              onPress={onContinue}
              style={styles.continueBtn}
            />
          </View>
        ) : null}

        {localHint ? <Text style={styles.hint}>{localHint}</Text> : null}
        {!speech.available && (status === 'ready' || status === 'processing') ? (
          <Text style={styles.hint}>
            Tip: Hold to speak needs a real iPhone. On Simulator, type the word.
          </Text>
        ) : null}
        {speech.partial && speech.listening ? (
          <Text style={styles.hint}>Hearing: “{speech.partial}”</Text>
        ) : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </ScrollView>

      {status === 'ready' || status === 'processing' ? (
        <View style={[styles.composer, { paddingBottom: insets.bottom + spacing.md }]}>
          <HoldToTalkButton
            isRecording={speech.listening}
            disabled={!canTalk && !speech.listening}
            onPressIn={onHoldStart}
            onPressOut={onHoldEnd}
            label={speech.available ? 'Hold to repeat' : 'Speech unavailable — type below'}
          />
          <AppTextField
            label="Your attempt"
            value={attempt}
            onChangeText={setAttempt}
            placeholder={`Type “${currentItem?.text ?? ''}” (works on Simulator)…`}
            editable={status === 'ready'}
            autoFocus={status === 'ready' && !speech.available}
          />
          <AppButton
            title="Submit attempt"
            onPress={onSubmitText}
            loading={status === 'processing'}
            disabled={!attempt.trim() || status !== 'ready'}
          />
          <AppButton title="Exit" variant="ghost" onPress={onExit} style={{ marginTop: 8 }} />
        </View>
      ) : (
        <View style={{ paddingBottom: insets.bottom + spacing.md, paddingHorizontal: spacing.lg }}>
          <AppButton title="Exit" variant="ghost" onPress={onExit} />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, marginBottom: spacing.sm },
  category: { ...typography.title, fontSize: 20 },
  progress: { ...typography.caption, marginTop: 2 },
  body: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  targetCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  targetLabel: { ...typography.label, marginBottom: spacing.xs },
  targetText: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.ink,
    textAlign: 'center',
  },
  ipa: { marginTop: spacing.sm, color: colors.inkMuted, fontSize: 16 },
  prompt: {
    marginTop: spacing.md,
    color: colors.inkMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
  playBtn: { marginTop: spacing.md, alignSelf: 'stretch' },
  hint: { marginTop: spacing.sm, color: colors.inkMuted, fontSize: 13, textAlign: 'center' },
  tipBox: {
    backgroundColor: colors.accentSoft,
    borderRadius: 14,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  tipTitle: { fontWeight: '700', color: colors.accent, marginBottom: 6 },
  tipBody: { ...typography.body, color: colors.ink, fontSize: 15 },
  example: { marginTop: spacing.sm, color: colors.inkMuted, fontStyle: 'italic' },
  feedbackCard: {
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  feedbackPass: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  feedbackRetry: {
    backgroundColor: '#F8EDE6',
    borderColor: '#C47B3A',
  },
  score: { fontSize: 28, fontWeight: '700', color: colors.ink, marginBottom: spacing.sm },
  feedbackNotes: { ...typography.body, marginBottom: spacing.md },
  spoken: { marginTop: spacing.sm, color: colors.inkMuted, fontSize: 14, lineHeight: 20 },
  continueBtn: { marginTop: spacing.md },
  composer: {
    paddingHorizontal: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.backgroundAlt,
    paddingTop: spacing.md,
  },
  error: { color: colors.danger, marginTop: spacing.sm },
});
