import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../../../shared/components/AppButton';
import { AppTextField } from '../../../shared/components/AppTextField';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/redux';
import { clearAuthError, login } from '../store/authSlice';
import { colors, spacing, typography } from '../../../core/theme';
import type { AuthStackParamList } from '../../../app/navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector((s) => s.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const onSubmit = () => {
    dispatch(clearAuthError());
    dispatch(login({ email: email.trim(), password }));
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Text style={styles.brand}>Interview Coach</Text>
          <Text style={styles.subtitle}>
            Practice job interviews and articulation with a local AI coach.
          </Text>
        </View>

        <AppTextField
          label="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
        />
        <AppTextField
          label="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <AppButton
          title="Sign in"
          onPress={onSubmit}
          loading={status === 'loading'}
          disabled={!email || !password}
        />

        <AppButton
          title="Create account"
          variant="ghost"
          onPress={() => navigation.navigate('Register')}
          style={styles.secondary}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  hero: {
    marginBottom: spacing.xl,
  },
  brand: {
    ...typography.brand,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.inkMuted,
  },
  error: {
    color: colors.danger,
    marginBottom: spacing.md,
  },
  secondary: {
    marginTop: spacing.md,
  },
});
