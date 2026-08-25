import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../../core/theme';
import type { Correction } from '../types/interview.types';

interface Props {
  correction: Correction | null;
}

/** Polite English correction card — shown after the coach finishes. */
export function CorrectionCard({ correction }: Props) {
  if (!correction?.needed || !correction.natural) return null;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>More natural English</Text>
      {correction.original ? (
        <Text style={styles.original}>You said: “{correction.original}”</Text>
      ) : null}
      <Text style={styles.natural}>“{correction.natural}”</Text>
      {correction.explanation ? (
        <Text style={styles.explain}>{correction.explanation}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.accentSoft,
    borderRadius: 14,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    fontWeight: '700',
    color: colors.accent,
    marginBottom: spacing.xs,
  },
  original: {
    color: colors.inkMuted,
    marginBottom: spacing.xs,
    fontSize: 14,
  },
  natural: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
  },
  explain: {
    marginTop: spacing.sm,
    color: colors.inkMuted,
    fontSize: 13,
    lineHeight: 18,
  },
});
