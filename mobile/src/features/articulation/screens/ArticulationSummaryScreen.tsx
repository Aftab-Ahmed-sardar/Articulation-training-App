import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../../../shared/components/AppButton';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/redux';
import { resetArticulation } from '../store/articulationSlice';
import { colors, spacing, typography } from '../../../core/theme';
import type { AppStackParamList } from '../../../app/navigation/types';

type Props = NativeStackScreenProps<AppStackParamList, 'ArticulationSummary'>;

export function ArticulationSummaryScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { category, passCount, attemptCount, totalItems } = useAppSelector(
    (s) => s.articulation,
  );

  const accuracy =
    attemptCount > 0 ? Math.round((passCount / attemptCount) * 100) : 0;

  const onDone = () => {
    dispatch(resetArticulation());
    navigation.popToTop();
  };

  const onAgain = () => {
    dispatch(resetArticulation());
    navigation.navigate('ArticulationCategories');
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.lg }]}>
      <Text style={styles.brand}>Interview Coach</Text>
      <Text style={styles.title}>Practice complete</Text>
      <Text style={styles.lead}>
        {category?.title ?? 'Articulation'} — keep repeating until the mouth shape feels automatic.
      </Text>

      <View style={styles.stats}>
        <Stat label="Words practiced" value={`${totalItems}`} />
        <Stat label="Passed attempts" value={`${passCount}`} />
        <Stat label="Total attempts" value={`${attemptCount}`} />
        <Stat label="Pass rate" value={`${accuracy}%`} />
      </View>

      <Text style={styles.tip}>
        Tip: Revisit sounds that scored under 70. Exaggerate once, then say the word at natural
        interview speed.
      </Text>

      <AppButton title="Practice another set" onPress={onAgain} />
      <AppButton title="Back to home" variant="ghost" onPress={onDone} style={styles.secondary} />
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
  },
  brand: { ...typography.brand, fontSize: 26, marginBottom: spacing.xs },
  title: { ...typography.title, marginBottom: spacing.sm },
  lead: { ...typography.body, color: colors.inkMuted, marginBottom: spacing.xl },
  stats: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  statLabel: { color: colors.ink, fontSize: 15 },
  statValue: { fontWeight: '700', color: colors.accent, fontSize: 15 },
  tip: { ...typography.body, color: colors.inkMuted, marginBottom: spacing.xl },
  secondary: { marginTop: spacing.md },
});
