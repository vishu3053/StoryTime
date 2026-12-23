import { useRouter } from 'expo-router';
import { useState } from 'react';

import {
  BackButton,
  Button,
  Checkbox,
  ErrorText,
  ScreenContainer,
  Text,
  TextButton,
  TextField,
} from '@/components';
import { useSubmit } from '@/hooks/useSubmit';
import { signUp } from '@/services/auth';
import { setPendingEmail } from '@/store/session';
import { spacing } from '@/theme';
import { emailProblem, MIN_PASSWORD, newPasswordProblem } from '@/utils/validation';

export default function SignUpScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeated, setRepeated] = useState('');
  const [isParent, setIsParent] = useState(false);

  const { busy, error, submit } = useSubmit(
    async () => {
      const { session } = await signUp(email, password);
      setPendingEmail(email);
      // Without a session, Supabase is waiting for the email to be confirmed.
      if (!session) router.push('/verify-email');
    },
    () =>
      emailProblem(email) ??
      newPasswordProblem(password, repeated) ??
      (isParent ? null : 'Only a parent or guardian can create an account.'),
  );

  return (
    <ScreenContainer scroll style={{ gap: spacing.lg }}>
      <BackButton />
      <Text variant="title">Create your{'\n'}parent account</Text>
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
        hint={`At least ${MIN_PASSWORD} characters`}
        password
        value={password}
        onChangeText={setPassword}
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <TextField
        label="Repeat password"
        password
        value={repeated}
        onChangeText={setRepeated}
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <Checkbox
        label="I am a parent or guardian, 18 or older"
        checked={isParent}
        onChange={setIsParent}
      />
      <ErrorText>{error}</ErrorText>
      <Button title="Create account" loading={busy} onPress={submit} />
      <TextButton
        title="I already have an account"
        onPress={() => router.replace('/sign-in')}
        disabled={busy}
      />
    </ScreenContainer>
  );
}
