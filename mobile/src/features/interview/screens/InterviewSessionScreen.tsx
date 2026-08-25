import React, { useEffect, useRef, useState } from 'react';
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
  clearInterviewError,
  endInterview,
  markAiFinishedSpeaking,
  submitAnswer,
} from '../store/interviewSlice';
import { VoiceOrb } from '../components/VoiceOrb';
import { CorrectionCard } from '../components/CorrectionCard';
import { colors, spacing, typography } from '../../../core/theme';
import type { AppStackParamList } from '../../../app/navigation/types';

type Props = NativeStackScreenProps<AppStackParamList, 'InterviewSession'>;

/**
 * Live interview session.
 * Coach speech: server WAV (macOS say / Piper) or on-device TTS.
 * Answers: on-device speech recognition → text API (no Whisper required).
 */
export function InterviewSessionScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const {
    status,
    turns,
    currentQuestion,
    latestCorrection,
    error,
    processingHint,
    setup,
    sessionId,
  } = useAppSelector((s) => s.interview);

  const [answer, setAnswer] = useState('');
  const [localHint, setLocalHint] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const player = useAudioPlayer();
  const tts = useOnDeviceTts();
  const speech = useSpeechRecognition();
  const speakingTurnRef = useRef<number | null>(null);

  useEffect(() => {
    if (speech.error) {
      setLocalHint(speech.error);
    }
  }, [speech.error]);

  /**
   * Coach "speaking" phase must ALWAYS end — otherwise Hold to speak stays disabled.
   * Failsafe timeout + skip button protect against missed audio/TTS end events.
   */
  useEffect(() => {
    if (status !== 'ai_speaking') return;

    const lastAi = [...turns].reverse().find((t) => t.role === 'ai');
    if (!lastAi) {
      dispatch(markAiFinishedSpeaking());
      return;
    }

    // Already handling this turn (Strict Mode remount) — keep a failsafe only.
    if (speakingTurnRef.current === lastAi.id) {
      const failsafe = setTimeout(() => dispatch(markAiFinishedSpeaking()), 2500);
      return () => clearTimeout(failsafe);
    }

    speakingTurnRef.current = lastAi.id;
    let cancelled = false;
    let finished = false;

    const finish = () => {
      if (cancelled || finished) return;
      finished = true;
      dispatch(markAiFinishedSpeaking());
    };

    // Hard cap so UI never sticks on "Coach speaking"
    const failsafeMs = Math.min(10000, Math.max(2800, lastAi.text.length * 45));
    const failsafe = setTimeout(finish, failsafeMs);

    (async () => {
      try {
        if (lastAi.audioUrl) {
          const played = await player.play(lastAi.audioUrl, finish);
          if (played) return;
        }
        const spoken = await tts.speak(lastAi.text, finish);
        if (!spoken) finish();
      } catch {
        finish();
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(failsafe);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, turns, dispatch]);

  const skipCoachSpeaking = () => {
    tts.stop();
    player.stop();
    dispatch(markAiFinishedSpeaking());
  };

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [turns, latestCorrection]);

  useEffect(() => {
    if (status === 'ended' && sessionId) {
      navigation.replace('InterviewReport', { sessionId });
    }
  }, [status, sessionId, navigation]);

  const canType = status === 'listening' && answer.trim().length > 0;
  // Keep button tappable when Voice is unavailable so we can show the type-below hint
  const canTalk = status === 'listening' && !speech.listening;

  const onSendText = () => {
    if (!canType) return;
    const text = answer.trim();
    setAnswer('');
    setLocalHint(null);
    speech.clearError();
    dispatch(clearInterviewError());
    dispatch(submitAnswer(text));
  };

  const onHoldStart = async () => {
    if (status !== 'listening') return;
    setLocalHint(null);
    speech.clearError();
    dispatch(clearInterviewError());

    if (!speech.available) {
      setLocalHint(
        'Speech recognition isn’t available on Simulator. Type your answer below — or test Hold to speak on a real iPhone.',
      );
      return;
    }

    const ok = await speech.start();
    if (!ok) {
      setLocalHint(
        'Couldn’t start speech recognition. Type your answer below (Simulator often blocks this).',
      );
    }
  };

  const onHoldEnd = async () => {
    if (!speech.listening && !speech.available) return;
    const transcript = await speech.stop();
    if (!transcript) {
      setLocalHint('No speech captured — type your answer below.');
      return;
    }
    setAnswer(transcript);
    setLocalHint(null);
    speech.clearError();
    dispatch(submitAnswer(transcript));
  };

  const onEnd = () => {
    player.stop();
    tts.stop();
    speech.cancel();
    dispatch(endInterview());
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Text style={styles.job}>{setup.jobTitle}</Text>
        <Text style={styles.meta}>
          {setup.experienceLevel} · {setup.language}
        </Text>
      </View>

      <VoiceOrb status={status} />

      {status === 'ai_speaking' ? (
        <View style={styles.skipWrap}>
          <AppButton title="I'm ready — continue" variant="ghost" onPress={skipCoachSpeaking} />
        </View>
      ) : null}

      <ScrollView
        ref={scrollRef}
        style={styles.transcript}
        contentContainerStyle={styles.transcriptContent}>
        {turns.map((turn) => (
          <View
            key={`${turn.id}-${turn.turnIndex}`}
            style={[styles.bubble, turn.role === 'ai' ? styles.aiBubble : styles.userBubble]}>
            <Text style={styles.bubbleRole}>{turn.role === 'ai' ? 'Coach' : 'You'}</Text>
            <Text style={styles.bubbleText}>{turn.text}</Text>
          </View>
        ))}

        <CorrectionCard correction={latestCorrection} />

        {currentQuestion && status !== 'ended' ? (
          <Text style={styles.currentQ}>Current focus: {currentQuestion}</Text>
        ) : null}

        {processingHint ? <Text style={styles.hint}>{processingHint}</Text> : null}
        {localHint ? <Text style={styles.hint}>{localHint}</Text> : null}
        {!speech.available ? (
          <Text style={styles.hint}>
            Tip: Hold to speak needs a real iPhone. On Simulator, type your answer.
          </Text>
        ) : null}
        {speech.partial && speech.listening ? (
          <Text style={styles.hint}>Hearing: “{speech.partial}”</Text>
        ) : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </ScrollView>

      <View style={[styles.composer, { paddingBottom: insets.bottom + spacing.md }]}>
        <HoldToTalkButton
          isRecording={speech.listening}
          disabled={!canTalk && !speech.listening}
          onPressIn={onHoldStart}
          onPressOut={onHoldEnd}
          label={speech.available ? 'Hold to speak' : 'Speech unavailable — type below'}
        />

        <AppTextField
          label="Your answer"
          value={answer}
          onChangeText={setAnswer}
          placeholder={
            status === 'listening'
              ? 'Type your answer here (works on Simulator)…'
              : 'Wait for the coach…'
          }
          editable={status === 'listening'}
          multiline
          style={styles.answerInput}
          autoFocus={status === 'listening' && !speech.available}
        />
        <View style={styles.actions}>
          <AppButton
            title="Send answer"
            onPress={onSendText}
            disabled={!canType}
            loading={status === 'processing'}
            style={styles.send}
          />
          <AppButton
            title="End interview"
            variant="ghost"
            onPress={onEnd}
            disabled={status === 'starting' || status === 'processing' || !sessionId}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg },
  job: { ...typography.title, fontSize: 20 },
  meta: { ...typography.caption, marginTop: 2 },
  skipWrap: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  transcript: { flex: 1, paddingHorizontal: spacing.lg },
  transcriptContent: { paddingBottom: spacing.md },
  bubble: {
    borderRadius: 14,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  aiBubble: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  userBubble: {
    backgroundColor: colors.accentSoft,
  },
  bubbleRole: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.inkMuted,
    marginBottom: 4,
  },
  bubbleText: {
    ...typography.body,
  },
  currentQ: {
    marginTop: spacing.sm,
    color: colors.accent,
    fontWeight: '600',
  },
  hint: { color: colors.inkMuted, marginTop: spacing.sm },
  error: { color: colors.danger, marginTop: spacing.sm },
  composer: {
    paddingHorizontal: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.backgroundAlt,
    paddingTop: spacing.md,
  },
  answerInput: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  actions: { gap: 8 },
  send: { marginBottom: 0 },
});
