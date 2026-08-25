import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../core/theme';

interface Props {
  isRecording: boolean;
  disabled?: boolean;
  onPressIn: () => void;
  onPressOut: () => void;
  label?: string;
}

/**
 * Hold-to-talk control used by Interview and Articulation sessions.
 */
export function HoldToTalkButton({
  isRecording,
  disabled = false,
  onPressIn,
  onPressOut,
  label = 'Hold to speak',
}: Props) {
  return (
    <Pressable
      disabled={disabled}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={({ pressed }) => [
        styles.base,
        (isRecording || pressed) && styles.active,
        disabled && styles.disabled,
      ]}>
      <View style={[styles.dot, isRecording && styles.dotLive]} />
      <Text style={styles.label}>{isRecording ? 'Release to send' : label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 56,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  active: {
    backgroundColor: '#F8EDE6',
    borderColor: '#C47B3A',
  },
  disabled: {
    opacity: 0.45,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.inkSubtle,
  },
  dotLive: {
    backgroundColor: colors.danger,
  },
  label: {
    color: colors.ink,
    fontWeight: '700',
    fontSize: 15,
  },
});
