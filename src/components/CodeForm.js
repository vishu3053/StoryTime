import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { useSubmit } from '@/hooks/useSubmit';
import { colors, spacing } from '@/theme';
import { codeProblem } from '@/utils/validation';
import { Button } from './Button';
import { ErrorText } from './ErrorText';
import { Text } from './Text';
import { TextButton } from './TextButton';
import { TextField } from './TextField';

const WAIT_SECONDS = 60; // Supabase refuses to send emails faster than this

/** Asks for the code we emailed. onVerify(code) checks it; onResend() sends another. */
export function CodeForm({ email, onVerify, onResend }) {
  const [code, setCode] = useState('');
  const [wait, setWait] = useState(WAIT_SECONDS);
  const [sentAgain, setSentAgain] = useState(false);

  useEffect(() => {
    if (wait === 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const verify = useSubmit(
    () => onVerify(code),
    () => codeProblem(code),
  );
  const resend = useSubmit(async () => {
    setSentAgain(false);
    await onResend();
    setSentAgain(true);
    setCode('');
    setWait(WAIT_SECONDS);
  });

  return (
    <View style={{ gap: spacing.lg }}>
      <Text>
        Enter the code we sent to{' '}
        <Text variant="label" color={colors.ink}>
          {email}
        </Text>
        . It can take a minute, and sometimes lands in spam.
      </Text>
      <TextField
        label="Code"
        value={code}
        onChangeText={setCode}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={10}
      />
      {sentAgain && (
        <Text variant="label" color={colors.success} accessibilityRole="alert">
          We sent a new code.
        </Text>
      )}
      <ErrorText>{verify.error ?? resend.error}</ErrorText>
      <Button title="Continue" loading={verify.busy} onPress={verify.submit} />
      <TextButton
        title={wait > 0 ? `Send again in ${wait} s` : 'Send a new code'}
        disabled={wait > 0 || resend.busy}
        onPress={resend.submit}
      />
    </View>
  );
}
