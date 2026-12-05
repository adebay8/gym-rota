import { BricolageGrotesque_600SemiBold } from '@expo-google-fonts/bricolage-grotesque/600SemiBold';
import { HankenGrotesk_400Regular } from '@expo-google-fonts/hanken-grotesk/400Regular';
import { HankenGrotesk_600SemiBold } from '@expo-google-fonts/hanken-grotesk/600SemiBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import type React from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { startRestAlerts } from '../src/rest/rest-alerts.ts';
import { hydrateProgress } from '../src/storage/progress.store.ts';
import { startSyncAgent } from '../src/sync/sync.agent.ts';
import { FONTS } from '../src/theme/theme.constants.ts';
import { usePalette } from '../src/theme/theme.hooks.ts';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout(): React.JSX.Element | null {
  const palette = usePalette();
  const scheme = useColorScheme();
  const [areFontsLoaded] = useFonts({ BricolageGrotesque_600SemiBold, HankenGrotesk_400Regular, HankenGrotesk_600SemiBold });
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // The log is read before the first screen, so nothing ever renders half-loaded.
    void hydrateProgress().then(() => {
      setIsHydrated(true);
      startRestAlerts();
      void startSyncAgent();
    });
  }, []);

  const isReady = areFontsLoaded && isHydrated;
  useEffect(() => {
    if (isReady) void SplashScreen.hideAsync();
  }, [isReady]);
  if (!isReady) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style={scheme === 'light' ? 'dark' : 'light'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: palette.ground },
          headerShadowVisible: false,
          headerTintColor: palette.text,
          headerTitleStyle: { fontFamily: FONTS.TEXT_STRONG, color: palette.text },
          headerBackButtonDisplayMode: 'default',
          contentStyle: { backgroundColor: palette.ground },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false, title: 'Days' }} />
        <Stack.Screen name="sync" options={{ title: 'Sync', headerBackTitle: 'Days' }} />
        <Stack.Screen name="rules" options={{ title: 'How to train', headerBackTitle: 'Days' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
