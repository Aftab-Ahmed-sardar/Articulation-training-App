import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../../../shared/components/AppButton';
import { AppTextField } from '../../../shared/components/AppTextField';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/redux';
import { setSetup, startInterview } from '../store/interviewSlice';
import { colors, spacing, typography } from '../../../core/theme';
import type { AppStackParamList } from '../../../app/navigation/types';

type Props = NativeStackScreenProps<AppStackParamList, 'InterviewSetup'>;

const JOB_PRESETS = [
  'React Native Developer',
  'Node.js Developer',
  'Flutter Developer',
  'Full Stack Developer',
];

const EXPERIENCE_PRESETS = ['Fresher', '2 Years', '4 Years', '10 Years'];

export function InterviewSetupScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { setup, status, error } = useAppSelector((s) => s.interview);
  const [jobTitle, setJobTitle] = useState(setup.jobTitle);
  const [experienceLevel, setExperienceLevel] = useState(setup.experienceLevel);
  const [language] = useState('English');

  const canStart = useMemo(
    () => jobTitle.trim().length >= 2 && experienceLevel.trim().length >= 1,
    [jobTitle, experienceLevel],
  );

  const onStart = async () => {
    const payload = {
      jobTitle: jobTitle.trim(),
      experienceLevel: experienceLevel.trim(),
      language,
    };
    dispatch(setSetup(payload));
    const result = await dispatch(startInterview(payload));
    if (startInterview.fulfilled.match(result)) {
      navigation.replace('InterviewSession');
    }
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.md }]}
      keyboardShouldPersistTaps="handled">
      <Pressable onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← Home</Text>
      </Pressable>

      <Text style={styles.brand}>Interview Coach</Text>
      <Text style={styles.title}>AI Job Interview</Text>
      <Text style={styles.lead}>
        Set your role and experience. The coach will ask one related question at a time and help
        your English as you answer.
      </Text>

      <AppTextField
        label="Job Title"
        value={jobTitle}
        onChangeText={setJobTitle}
        placeholder="e.g. React Native Developer"
      />
      <View style={styles.chips}>
        {JOB_PRESETS.map((job) => (
          <Pressable
            key={job}
            onPress={() => setJobTitle(job)}
            style={[styles.chip, jobTitle === job && styles.chipActive]}>
            <Text style={[styles.chipText, jobTitle === job && styles.chipTextActive]}>{job}</Text>
          </Pressable>
        ))}
      </View>

      <AppTextField
        label="Experience"
        value={experienceLevel}
        onChangeText={setExperienceLevel}
        placeholder="e.g. 2 Years"
      />
      <View style={styles.chips}>
        {EXPERIENCE_PRESETS.map((exp) => (
          <Pressable
            key={exp}
            onPress={() => setExperienceLevel(exp)}
            style={[styles.chip, experienceLevel === exp && styles.chipActive]}>
            <Text
              style={[styles.chipText, experienceLevel === exp && styles.chipTextActive]}>
              {exp}
            </Text>
          </Pressable>
        ))}
      </View>

      <AppTextField label="Language" value={language} editable={false} />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <AppButton
        title="Start Interview"
        onPress={onStart}
        loading={status === 'starting'}
        disabled={!canStart}
        style={styles.cta}
      />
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
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.md },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  chipText: { color: colors.inkMuted, fontSize: 13 },
  chipTextActive: { color: colors.accent, fontWeight: '700' },
  error: { color: colors.danger, marginBottom: spacing.md },
  cta: { marginTop: spacing.md },
});
