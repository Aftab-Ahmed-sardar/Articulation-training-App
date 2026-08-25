import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from '../../features/auth/screens/LoginScreen';
import { RegisterScreen } from '../../features/auth/screens/RegisterScreen';
import { HomeScreen } from '../../features/home/screens/HomeScreen';
import { InterviewSetupScreen } from '../../features/interview/screens/InterviewSetupScreen';
import { InterviewSessionScreen } from '../../features/interview/screens/InterviewSessionScreen';
import { InterviewReportScreen } from '../../features/interview/screens/InterviewReportScreen';
import { ArticulationCategoriesScreen } from '../../features/articulation/screens/ArticulationCategoriesScreen';
import { ArticulationSessionScreen } from '../../features/articulation/screens/ArticulationSessionScreen';
import { ArticulationSummaryScreen } from '../../features/articulation/screens/ArticulationSummaryScreen';
import { useAppDispatch, useAppSelector } from '../../shared/hooks/redux';
import { bootstrapAuth } from '../../features/auth/store/authSlice';
import { colors } from '../../core/theme';
import type { AuthStackParamList, AppStackParamList } from './types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function AppNavigator() {
  return (
    <AppStack.Navigator screenOptions={{ headerShown: false }}>
      <AppStack.Screen name="Home" component={HomeScreen} />
      <AppStack.Screen name="InterviewSetup" component={InterviewSetupScreen} />
      <AppStack.Screen name="InterviewSession" component={InterviewSessionScreen} />
      <AppStack.Screen name="InterviewReport" component={InterviewReportScreen} />
      <AppStack.Screen name="ArticulationCategories" component={ArticulationCategoriesScreen} />
      <AppStack.Screen name="ArticulationSession" component={ArticulationSessionScreen} />
      <AppStack.Screen name="ArticulationSummary" component={ArticulationSummaryScreen} />
    </AppStack.Navigator>
  );
}

/**
 * Auth gate: bootstrap JWT, then show Auth or App stack.
 */
export function RootNavigator() {
  const dispatch = useAppDispatch();
  const { status, bootstrapped } = useAppSelector((s) => s.auth);

  useEffect(() => {
    dispatch(bootstrapAuth());
  }, [dispatch]);

  if (!bootstrapped) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {status === 'authenticated' ? <AppNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
