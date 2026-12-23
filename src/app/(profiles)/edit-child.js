import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { BackButton, ChildForm, ErrorText, ScreenContainer, Text, TextButton } from '@/components';
import { useChildren, useDeleteChild, useSaveChild } from '@/hooks/useFamily';
import { useSubmit } from '@/hooks/useSubmit';
import { colors, spacing } from '@/theme';

export default function EditChildScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const children = useChildren();
  const saveChild = useSaveChild();
  const deleteChild = useDeleteChild();

  const child = children.data?.find((item) => item.id === id);

  const save = async (details) => {
    await saveChild.mutateAsync({ id, ...details });
    router.back();
  };

  const removal = useSubmit(async () => {
    await deleteChild.mutateAsync(id);
    router.back();
  });

  const confirmRemoval = () =>
    Alert.alert(
      `Remove ${child.nickname}?`,
      'This deletes the profile and everything saved with it. You cannot undo this.',
      [
        { text: 'Keep', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: removal.submit },
      ],
    );

  // The profile is briefly gone from the list while this screen closes after a removal.
  if (!child) return deleteChild.isIdle ? <Redirect href="/who-is-listening" /> : null;

  return (
    <ScreenContainer scroll style={{ gap: spacing.lg }}>
      <BackButton />
      <Text variant="title">Change profile</Text>
      <ChildForm child={child} onSave={save} />
      <ErrorText>{removal.error}</ErrorText>
      <TextButton
        title="Remove this child"
        color={colors.danger}
        disabled={removal.busy}
        onPress={confirmRemoval}
      />
    </ScreenContainer>
  );
}
