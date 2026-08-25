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
import { clearAuthError, register } from '../store/authSlice';
import { colors, spacing, typography } from '../../../core/theme';
import type { AuthStackParamList } from '../../../app/navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector((s) => s.auth);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const onSubmit = () => {
    dispatch(clearAuthError());
    dispatch(register({ name: name.trim(), email: email.trim(), password }));
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>Local account for your practice sessions.</Text>
        </View>

        <AppTextField label="Name" value={name} onChangeText={setName} placeholder="Your name" />
        <AppTextField
          label="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
        />
        <AppTextField
          label="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          placeholder="At least 8 characters"
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <AppButton
          title="Register"
          onPress={onSubmit}
          loading={status === 'loading'}
          disabled={!name || !email || password.length < 8}
        />

        <AppButton
          title="Back to sign in"
          variant="ghost"
          onPress={() => navigation.goBack()}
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
  title: {
    ...typography.title,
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
