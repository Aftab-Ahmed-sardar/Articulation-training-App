import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../../core/theme';
import type { SessionUiStatus } from '../types/interview.types';

interface Props {
  status: SessionUiStatus;
}

/**
 * Visual focus for the live interview — pulses while the coach speaks,
 * while listening, or while processing.
 */
export function VoiceOrb({ status }: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (status === 'listening' || status === 'processing' || status === 'ai_speaking') {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(scale, {
            toValue: 1.12,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      );
      loop.start();
      return () => loop.stop();
    }

    Animated.timing(scale, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [status, scale]);

  const label =
    status === 'ai_speaking'
      ? 'Coach speaking'
      : status === 'listening'
        ? 'Your turn — answer below'
        : status === 'processing'
          ? 'Thinking…'
          : status === 'ended'
            ? 'Interview complete'
            : 'Ready';

  const orbColor =
    status === 'listening'
      ? colors.accent
      : status === 'processing'
        ? '#C47B3A'
        : status === 'ai_speaking'
          ? '#2F5D8A'
          : colors.inkSubtle;

  return (
    <View style={styles.wrap}>
      <Animated.View
        style={[styles.orb, { backgroundColor: orbColor, transform: [{ scale }] }]}
      />
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  orb: {
    width: 88,
    height: 88,
    borderRadius: 44,
    opacity: 0.9,
  },
  label: {
    marginTop: spacing.md,
    color: colors.inkMuted,
    fontSize: 14,
    fontWeight: '600',
  },
});
