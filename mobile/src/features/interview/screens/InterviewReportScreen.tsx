import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../../../shared/components/AppButton';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/redux';
import { loadReport, resetInterview } from '../store/interviewSlice';
import { colors, spacing, typography } from '../../../core/theme';
import type { AppStackParamList } from '../../../app/navigation/types';

type Props = NativeStackScreenProps<AppStackParamList, 'InterviewReport'>;

const SCORE_KEYS = [
  ['communication', 'Communication'],
  ['grammar', 'Grammar'],
  ['pronunciation', 'Pronunciation'],
  ['articulation', 'Articulation'],
  ['confidence', 'Confidence'],
  ['fluency', 'Fluency'],
  ['technicalKnowledge', 'Technical Knowledge'],
] as const;

export function InterviewReportScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const report = useAppSelector((s) => s.interview.report);
  const { sessionId } = route.params;

  useEffect(() => {
    if (!report) {
      dispatch(loadReport(sessionId));
    }
  }, [dispatch, report, sessionId]);

  const strengths = report?.strengths ?? report?.strengthsJson ?? [];
  const weaknesses = report?.weaknesses ?? report?.weaknessesJson ?? [];
  const practice = report?.suggestedPractice ?? report?.suggestedPracticeJson ?? [];

  const onDone = () => {
    dispatch(resetInterview());
    navigation.popToTop();
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.md }]}>
      <Text style={styles.brand}>Interview Coach</Text>
      <Text style={styles.title}>Your report</Text>

      {!report ? (
        <Text style={styles.lead}>Preparing your scorecard…</Text>
      ) : (
        <>
          <View style={styles.overall}>
            <Text style={styles.overallLabel}>Interview Score</Text>
            <Text style={styles.overallScore}>{report.overallScore}</Text>
          </View>

          <View style={styles.scores}>
            {SCORE_KEYS.map(([key, label]) => (
              <View key={key} style={styles.scoreRow}>
                <Text style={styles.scoreLabel}>{label}</Text>
                <Text style={styles.scoreValue}>{report[key]}</Text>
              </View>
            ))}
          </View>

          <Section title="Strengths" items={strengths} />
          <Section title="Weaknesses" items={weaknesses} />
          <Section title="Suggested practice" items={practice} />
        </>
      )}

      <AppButton title="Back to home" onPress={onDone} style={styles.cta} />
    </ScrollView>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {items.map((item) => (
        <Text key={item} style={styles.bullet}>
          • {item}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  brand: { ...typography.brand, fontSize: 26, marginBottom: spacing.xs },
  title: { ...typography.title, marginBottom: spacing.md },
  lead: { ...typography.body, color: colors.inkMuted },
  overall: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  overallLabel: { ...typography.label },
  overallScore: {
    fontSize: 56,
    fontWeight: '700',
    color: colors.accent,
    marginTop: spacing.xs,
  },
  scores: { marginBottom: spacing.lg },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  scoreLabel: { color: colors.ink, fontSize: 15 },
  scoreValue: { color: colors.ink, fontWeight: '700', fontSize: 15 },
  section: { marginBottom: spacing.lg },
  sectionTitle: { ...typography.title, fontSize: 18, marginBottom: spacing.sm },
  bullet: { ...typography.body, color: colors.inkMuted, marginBottom: 6 },
  cta: { marginTop: spacing.md },
});
