import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../core/theme';
import type { AiHealthProviders } from '../../core/api/healthApi';

interface Props {
  providers: AiHealthProviders | null;
  offline?: boolean;
}

/**
 * Compact status strip for local AI dependencies on the Home screen.
 */
export function AiStatusStrip({ providers, offline = false }: Props) {
  if (offline) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.title}>Local AI</Text>
        <Text style={styles.note}>API offline — start backend with npm run backend</Text>
      </View>
    );
  }

  if (!providers) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.title}>Local AI</Text>
        <Text style={styles.note}>Checking…</Text>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Local AI</Text>
      <View style={styles.row}>
        <Chip label="LLM" on={providers.llm} />
        <Chip label="STT" on={providers.stt} />
        <Chip label="TTS" on={providers.tts} />
      </View>
      <Text style={styles.note}>
        {!providers.stt || !providers.tts || !providers.llm
          ? 'Missing tools still work via text + built-in fallbacks. Run ./scripts/setup-local-ai.sh'
          : 'All local AI services are ready'}
      </Text>
    </View>
  );
}

function Chip({ label, on }: { label: string; on: boolean }) {
  return (
    <View style={[styles.chip, on ? styles.chipOn : styles.chipOff]}>
      <View style={[styles.dot, on ? styles.dotOn : styles.dotOff]} />
      <Text style={[styles.chipText, on ? styles.chipTextOn : styles.chipTextOff]}>
        {label} {on ? 'on' : 'off'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  title: {
    fontWeight: '700',
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
  },
  chipOn: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  chipOff: {
    backgroundColor: colors.backgroundAlt,
    borderColor: colors.border,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotOn: { backgroundColor: colors.accent },
  dotOff: { backgroundColor: colors.inkSubtle },
  chipText: { fontSize: 12, fontWeight: '600' },
  chipTextOn: { color: colors.accent },
  chipTextOff: { color: colors.inkMuted },
  note: {
    color: colors.inkMuted,
    fontSize: 12,
    lineHeight: 17,
  },
});
