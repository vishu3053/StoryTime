// The first screen: shows the splash, then sends people where they belong.
import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';

import { Button, ScreenContainer, SPLASH_MS, SplashView, Text, TextButton } from '@/components';
import { useAppStage } from '@/hooks/useAppStage';
import { useParentProfile } from '@/hooks/useFamily';
import { signOut } from '@/services/auth';
import { useAppStore } from '@/store/app';
import { spacing } from '@/theme';

export default function IndexScreen() {
  const stage = useAppStage();
  const { onboardingDone, selectedChildId } = useAppStore();
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSplashDone(true), SPLASH_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!splashDone || stage === 'loading') return <SplashView />;

  switch (stage) {
    case 'error':
      return <LoadProblem />;
    case 'resetPassword':
      return <Redirect href="/reset-password" />;
    case 'consent':
      return <Redirect href="/parental-consent" />;
    case 'family':
      return <Redirect href={selectedChildId ? '/home' : '/who-is-listening'} />;
    default:
      return <Redirect href={onboardingDone ? '/sign-in' : '/welcome'} />;
  }
}

function LoadProblem() {
  const profile = useParentProfile();
  return (
    <ScreenContainer style={{ justifyContent: 'center', gap: spacing.lg }}>
      <Text variant="title" center>
        We could not open your account
      </Text>
      <Text center>{profile.error?.message}</Text>
      <Button title="Try again" loading={profile.isFetching} onPress={() => profile.refetch()} />
      <TextButton title="Sign out" onPress={() => signOut()} />
    </ScreenContainer>
  );
}
