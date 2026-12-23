import { useRouter } from 'expo-router';

import { Art, BackButton, CodeForm, ScreenContainer, Text, TextButton } from '@/components';
import { confirmEmail, resendConfirmation } from '@/services/auth';
import { useSession } from '@/store/session';
import { spacing } from '@/theme';

export default function VerifyEmailScreen() {
  const router = useRouter();
  const email = useSession((state) => state.pendingEmail);

  // The right code also signs in; the guards in _layout.js then open the next screen.
  return (
    <ScreenContainer scroll style={{ gap: spacing.lg }}>
      <BackButton />
      <Art name="owl" size={110} />
      <Text variant="title">Check your email</Text>
      <CodeForm
        email={email}
        onVerify={(code) => confirmEmail(email, code)}
        onResend={() => resendConfirmation(email)}
      />
      <TextButton title="I already have an account" onPress={() => router.replace('/sign-in')} />
    </ScreenContainer>
  );
}
