import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/redux';
import { logout } from '../../auth/store/authSlice';
import { resetInterview } from '../../interview/store/interviewSlice';
import { resetArticulation } from '../../articulation/store/articulationSlice';
import { colors, spacing, typography } from '../../../core/theme';
import { AppButton } from '../../../shared/components/AppButton';
import { AiStatusStrip } from '../../../shared/components/AiStatusStrip';
import { fetchAiHealth, AiHealthProviders } from '../../../core/api/healthApi';
import type { AppStackParamList } from '../../../app/navigation/types';

type Props = NativeStackScreenProps<AppStackParamList, 'Home'>;

/**
 * Home hub — both practice modules + local AI readiness.
 */
export function HomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);

  const [providers, setProviders] = useState<AiHealthProviders | null>(null);
  const [apiOffline, setApiOffline] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadAi = useCallback(async () => {
    const health = await fetchAiHealth();
    if (!health) {
      setApiOffline(true);
      setProviders(null);
      return;
    }
    setApiOffline(false);
    setProviders(health.providers);
  }, []);

  useEffect(() => {
    loadAi();
  }, [loadAi]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAi();
    setRefreshing(false);
  };

  const openInterview = () => {
    dispatch(resetInterview());
    navigation.navigate('InterviewSetup');
  };

  const openArticulation = () => {
    dispatch(resetArticulation());
    navigation.navigate('ArticulationCategories');
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.md }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <Text style={styles.brand}>Interview Coach</Text>
      <Text style={styles.greeting}>Hello{user?.name ? `, ${user.name}` : ''}</Text>
      <Text style={styles.lead}>Choose a practice mode. Each session runs with your local AI.</Text>

      <AiStatusStrip providers={providers} offline={apiOffline} />

      <Pressable style={styles.module} onPress={openInterview}>
        <Text style={styles.moduleTitle}>AI Job Interview</Text>
        <Text style={styles.moduleBody}>
          Voice-style interview with follow-ups, English corrections, and a score report.
        </Text>
        <Text style={styles.badge}>Start practice →</Text>
      </Pressable>

      <Pressable style={styles.module} onPress={openArticulation}>
        <Text style={styles.moduleTitle}>Articulation Practice</Text>
        <Text style={styles.moduleBody}>
          Pronounce phonemes and technical words with mouth-position feedback.
        </Text>
        <Text style={styles.badge}>Start practice →</Text>
      </Pressable>

      <AppButton
        title="Sign out"
        variant="ghost"
        onPress={() => dispatch(logout())}
        style={styles.signOut}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
  brand: {
    ...typography.brand,
    marginBottom: spacing.sm,
  },
  greeting: {
    ...typography.title,
    marginBottom: spacing.xs,
  },
  lead: {
    ...typography.body,
    color: colors.inkMuted,
    marginBottom: spacing.lg,
  },
  module: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  moduleTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: spacing.xs,
  },
  moduleBody: {
    ...typography.body,
    color: colors.inkMuted,
    marginBottom: spacing.sm,
  },
  badge: {
    alignSelf: 'flex-start',
    color: colors.accent,
    fontWeight: '600',
    fontSize: 13,
  },
  signOut: {
    marginTop: spacing.lg,
  },
});
