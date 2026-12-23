import { useRouter } from 'expo-router';
import { useState } from 'react';

import {
  BackButton,
  Button,
  ErrorText,
  ScreenContainer,
  Text,
  TextButton,
  TextField,
} from '@/components';
import { useSubmit } from '@/hooks/useSubmit';
import { signIn } from '@/services/auth';
import { setPendingEmail, useSession } from '@/store/session';
import { spacing } from '@/theme';
import { emailProblem } from '@/utils/validation';

export default function SignInScreen() {
  const router = useRouter();
  const [email, setEmail] = useState(useSession((state) => state.pendingEmail));
  const [password, setPassword] = useState('');

  // After signing in, the guards in _layout.js open the next screen.
  const { busy, error, submit } = useSubmit(
    async () => {
      try {
        await signIn(email, password);
      } catch (cause) {
        if (cause.code !== 'email_not_confirmed') throw cause;
        setPendingEmail(email);
        router.push('/verify-email');
      }
    },
    () => emailProblem(email) ?? (password ? null : 'Enter your password.'),
  );

  return (
    <ScreenContainer scroll style={{ gap: spacing.lg }}>
      <BackButton />
      <Text variant="title">Welcome back</Text>
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="username"
      />
      <TextField
        label="Password"
        password
        value={password}
        onChangeText={setPassword}
        autoComplete="current-password"
        textContentType="password"
      />
      <ErrorText>{error}</ErrorText>
      <Button title="Sign in" loading={busy} onPress={submit} />
      <TextButton title="Forgot password?" onPress={() => router.push('/forgot-password')} />
      <TextButton title="Create an account" onPress={() => router.replace('/sign-up')} />
    </ScreenContainer>
  );
}
