import { useRouter } from 'expo-router';

import { BackButton, ChildForm, ScreenContainer, Text } from '@/components';
import { useSaveChild } from '@/hooks/useFamily';
import { spacing } from '@/theme';

export default function CreateChildScreen() {
  const router = useRouter();
  const saveChild = useSaveChild();

  const save = async (details) => {
    await saveChild.mutateAsync(details);
    router.back();
  };

  return (
    <ScreenContainer scroll style={{ gap: spacing.lg }}>
      <BackButton />
      <Text variant="title">Add a child</Text>
      <ChildForm onSave={save} />
    </ScreenContainer>
  );
}
