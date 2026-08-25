import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/redux';
import {
  fetchCategories,
  resetArticulation,
  startPractice,
} from '../store/articulationSlice';
import { colors, spacing, typography } from '../../../core/theme';
import type { AppStackParamList } from '../../../app/navigation/types';

type Props = NativeStackScreenProps<AppStackParamList, 'ArticulationCategories'>;

export function ArticulationCategoriesScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { categories, status, error } = useAppSelector((s) => s.articulation);

  useEffect(() => {
    dispatch(resetArticulation());
    dispatch(fetchCategories());
  }, [dispatch]);

  const onSelect = async (categoryId: number) => {
    const result = await dispatch(startPractice(categoryId));
    if (startPractice.fulfilled.match(result)) {
      navigation.navigate('ArticulationSession');
    }
  };

  const phonemes = categories.filter((c) => c.type === 'phoneme');
  const technical = categories.filter((c) => c.type === 'technical_word');

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.md }]}>
      <Pressable onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← Home</Text>
      </Pressable>

      <Text style={styles.brand}>Interview Coach</Text>
      <Text style={styles.title}>Articulation Practice</Text>
      <Text style={styles.lead}>
        Listen to the model pronunciation, repeat the word, and get mouth-position feedback until
        you improve.
      </Text>

      {status === 'loading' && !categories.length ? (
        <ActivityIndicator color={colors.accent} style={{ marginTop: spacing.xl }} />
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Text style={styles.section}>Practice sounds</Text>
      {phonemes.map((cat) => (
        <Pressable key={cat.id} style={styles.card} onPress={() => onSelect(cat.id)}>
          <Text style={styles.cardTitle}>{cat.title}</Text>
          <Text style={styles.cardBody}>{cat.description}</Text>
          <Text style={styles.meta}>{cat.itemCount ?? 0} words · Start →</Text>
        </Pressable>
      ))}

      <Text style={styles.section}>Technical interview words</Text>
      {technical.map((cat) => (
        <Pressable key={cat.id} style={styles.card} onPress={() => onSelect(cat.id)}>
          <Text style={styles.cardTitle}>{cat.title}</Text>
          <Text style={styles.cardBody}>{cat.description}</Text>
          <Text style={styles.meta}>{cat.itemCount ?? 0} words · Start →</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  back: { color: colors.accent, fontWeight: '600', marginBottom: spacing.md },
  brand: { ...typography.brand, fontSize: 28, marginBottom: spacing.xs },
  title: { ...typography.title, marginBottom: spacing.sm },
  lead: { ...typography.body, color: colors.inkMuted, marginBottom: spacing.lg },
  section: {
    ...typography.label,
    color: colors.ink,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  cardTitle: { fontSize: 17, fontWeight: '700', color: colors.ink, marginBottom: 4 },
  cardBody: { ...typography.body, color: colors.inkMuted, fontSize: 14, marginBottom: 8 },
  meta: { color: colors.accent, fontWeight: '600', fontSize: 13 },
  error: { color: colors.danger, marginBottom: spacing.md },
});
