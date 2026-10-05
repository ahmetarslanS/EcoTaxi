import '@/lib/i18n';

import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { LogBox, useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/features/auth/auth-provider';
import { queryClient } from '@/lib/query-client';

void SplashScreen.preventAutoHideAsync();

// expo-router's linking fork logs this when a dev-client launch URL arrives before the navigator mounts.
// It's internal to the library and dev-only; our code has no render-time side effects.
LogBox.ignoreLogs(["Can't perform a React state update on a component that hasn't mounted yet"]);

// Dev-only hook for driving navigation from scripts (Metro debugger). Stripped from release builds.
if (__DEV__) (globalThis as { __router?: typeof router }).__router = router;

export default function RootLayout() {
  const scheme = useColorScheme();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const colors = scheme === 'dark' ? Colors.dark : Colors.light;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accentText,
      background: colors.background,
      card: colors.background,
    },
  };

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider value={navTheme}>
          <RootNavigator />
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

function RootNavigator() {
  const { t } = useTranslation();
  const { session, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) void SplashScreen.hideAsync();
  }, [isLoading]);

  if (isLoading) return null;

  return (
    <Stack screenOptions={{ headerShown: false, headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="sign-in" options={{ title: t('auth.signIn') }} />
        <Stack.Screen
          name="sign-in-password"
          options={{ headerShown: true, title: '', headerTransparent: true }}
        />
        <Stack.Screen name="sign-up" options={{ headerShown: true, title: '', headerTransparent: true }} />
        <Stack.Screen name="verify" options={{ headerShown: true, title: '', headerTransparent: true }} />
      </Stack.Protected>
      <Stack.Screen name="legal/[doc]" options={{ presentation: 'modal', headerShown: true }} />
    </Stack>
  );
}
