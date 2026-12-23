import { useState } from 'react';

import { Button, ErrorText, ScreenContainer, Text, TextButton, TextField } from '@/components';
import { useSubmit } from '@/hooks/useSubmit';
import { changePassword, signOut } from '@/services/auth';
import { finishPasswordReset } from '@/store/session';
import { spacing } from '@/theme';
import { MIN_PASSWORD, newPasswordProblem } from '@/utils/validation';

export default function ResetPasswordScreen() {
  const [password, setPassword] = useState('');
  const [repeated, setRepeated] = useState('');

  const { busy, error, submit } = useSubmit(
    async () => {
      await changePassword(password);
      finishPasswordReset();
    },
    () => newPasswordProblem(password, repeated),
  );

  return (
    <ScreenContainer scroll style={{ gap: spacing.lg }}>
      <Text variant="title">Choose a new password</Text>
      <TextField
        label="New password"
        hint={`At least ${MIN_PASSWORD} characters`}
        password
        value={password}
        onChangeText={setPassword}
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <TextField
        label="Repeat new password"
        password
        value={repeated}
        onChangeText={setRepeated}
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <ErrorText>{error}</ErrorText>
      <Button title="Save password" loading={busy} onPress={submit} />
      <TextButton title="Cancel" onPress={() => signOut()} disabled={busy} />
    </ScreenContainer>
  );
}
