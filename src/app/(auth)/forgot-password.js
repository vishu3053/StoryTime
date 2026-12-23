import { useState } from 'react';

import {
  BackButton,
  Button,
  CodeForm,
  ErrorText,
  ScreenContainer,
  Text,
  TextField,
} from '@/components';
import { useSubmit } from '@/hooks/useSubmit';
import { checkResetCode, sendPasswordReset } from '@/services/auth';
import { useSession } from '@/store/session';
import { spacing } from '@/theme';
import { emailProblem } from '@/utils/validation';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState(useSession((state) => state.pendingEmail));
  const [sentTo, setSentTo] = useState(null);

  const { busy, error, submit } = useSubmit(
    async () => {
      await sendPasswordReset(email);
      setSentTo(email.trim());
    },
    () => emailProblem(email),
  );

  return (
    <ScreenContainer scroll style={{ gap: spacing.lg }}>
      <BackButton />
      <Text variant="title">{sentTo ? 'Check your email' : 'Forgot your password?'}</Text>
      {sentTo ? (
        <>
          {/* Does not say whether the account exists, so nobody can find out who uses the app. */}
          <Text>If this email has an account, a code is on its way.</Text>
          <CodeForm
            email={sentTo}
            onVerify={(code) => checkResetCode(sentTo, code)}
            onResend={() => sendPasswordReset(sentTo)}
          />
        </>
      ) : (
        <>
          <Text>Enter your email and we will send you a code to choose a new one.</Text>
          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoComplete="email"
          />
          <ErrorText>{error}</ErrorText>
          <Button title="Send code" loading={busy} onPress={submit} />
        </>
      )}
    </ScreenContainer>
  );
}
