// NOTE: a checkbox may not count as verifiable parental consent under COPPA (US)
// or the DPDP Act (India). This needs a legal review before launch.
import { useState } from 'react';

import {
  Button,
  Card,
  Checkbox,
  CountryPicker,
  ErrorText,
  ScreenContainer,
  Text,
  TextButton,
} from '@/components';
import { useGiveConsent } from '@/hooks/useFamily';
import { useSubmit } from '@/hooks/useSubmit';
import { signOut } from '@/services/auth';
import { colors, spacing } from '@/theme';

export default function ParentalConsentScreen() {
  const [country, setCountry] = useState(null);
  const [agreed, setAgreed] = useState(false);
  const giveConsent = useGiveConsent();

  const { busy, error, submit } = useSubmit(
    () => giveConsent.mutateAsync(country),
    () => {
      if (!country) return 'Choose your country.';
      return agreed ? null : 'Tick the box to give your consent.';
    },
  );

  return (
    <ScreenContainer scroll style={{ gap: spacing.lg }}>
      <Text variant="title">Before your child starts</Text>
      <Text>We need the permission of a parent or guardian to save details about a child.</Text>
      <Card style={{ gap: spacing.sm }}>
        <Text variant="cardTitle">What we save</Text>
        <Text>• A nickname, a cartoon picture and an age range</Text>
        <Text>• The kinds of stories your child likes</Text>
        <Text>We never ask for a real name, a photo or a birthday.</Text>
        <Text>You can change or remove a child’s profile at any time.</Text>
      </Card>
      <CountryPicker value={country} onChange={setCountry} />
      <Checkbox
        label="I am the parent or guardian and I give consent"
        checked={agreed}
        onChange={setAgreed}
      />
      <ErrorText>{error}</ErrorText>
      <Button title="Continue" loading={busy} onPress={submit} />
      <TextButton title="Sign out" color={colors.body} onPress={() => signOut()} disabled={busy} />
    </ScreenContainer>
  );
}
