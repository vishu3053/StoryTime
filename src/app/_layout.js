import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_600SemiBold } from '@expo-google-fonts/dm-sans/600SemiBold';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { Poppins_700Bold } from '@expo-google-fonts/poppins/700Bold';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { MiniPlayer } from '@/components';
import { useAppStage } from '@/hooks/useAppStage';
import { useNarratorCare } from '@/hooks/useNarratorCare';
import { queryClient } from '@/services/queryClient';
import { startSession } from '@/store/session';
import { colors } from '@/theme';

// Keep the splash screen up until the fonts are ready.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_600SemiBold,
    DMSans_700Bold,
    Poppins_700Bold,
  });
  // If a font fails to load, carry on with the phone's own font.
  const ready = fontsLoaded || Boolean(fontError);

  useEffect(() => startSession(), []);

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Screens />
      <PlayerBelow />
    </QueryClientProvider>
  );
}

/** The mini-player, under every screen where it makes sense. */
function PlayerBelow() {
  useNarratorCare();
  const [screen] = useSegments();
  // The tabs show it above their own bar.
  if (['(tabs)', 'read', 'listen'].includes(screen)) return null;
  return <MiniPlayer atBottom />;
}

// Each group of screens can only be opened in its own stage. When the stage
// changes, the app falls back to "index", which opens the right screen.
function Screens() {
  const stage = useAppStage();

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}>
      <Stack.Screen name="index" options={{ animation: 'fade' }} />

      <Stack.Protected guard={stage === 'signedOut'}>
        <Stack.Screen name="(onboarding)/welcome" options={{ animation: 'fade' }} />
        <Stack.Screen name="(onboarding)/slides" />
        <Stack.Screen name="(auth)/sign-in" />
        <Stack.Screen name="(auth)/sign-up" />
        <Stack.Screen name="(auth)/verify-email" />
        <Stack.Screen name="(auth)/forgot-password" />
      </Stack.Protected>

      <Stack.Protected guard={stage === 'resetPassword'}>
        <Stack.Screen name="(auth)/reset-password" />
      </Stack.Protected>

      <Stack.Protected guard={stage === 'consent'}>
        <Stack.Screen name="(auth)/parental-consent" />
      </Stack.Protected>

      <Stack.Protected guard={stage === 'family'}>
        <Stack.Screen name="(profiles)/who-is-listening" options={{ animation: 'fade' }} />
        <Stack.Screen name="(profiles)/create-child" />
        <Stack.Screen name="(profiles)/edit-child" />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="category/[id]" />
        <Stack.Screen name="search" options={{ animation: 'fade' }} />
        <Stack.Screen name="story/[id]" />
        <Stack.Screen name="read/[id]" options={{ gestureEnabled: false }} />
        <Stack.Screen name="listen/[id]" options={{ animation: 'slide_from_bottom' }} />
      </Stack.Protected>
    </Stack>
  );
}
