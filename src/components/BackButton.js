import { useCanGoBack, useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { sizes, spacing } from '@/theme';
import { Icon } from './art/Icon';

/** Arrow that returns to the previous screen. Hidden when there is none. */
export function BackButton({ color }) {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  if (!canGoBack) return null;
  return (
    <Pressable
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel="Go back"
      style={styles.button}
    >
      <Icon name="back" size={30} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    marginLeft: -spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
