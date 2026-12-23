import { Pressable, StyleSheet } from 'react-native';

import { colors, sizes, spacing } from '@/theme';
import { Text } from './Text';

/** A quiet button that looks like a link. */
export function TextButton({ title, onPress, color = colors.primary, disabled, style }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      style={({ pressed }) => [styles.button, (pressed || disabled) && styles.faded, style]}
    >
      <Text variant="label" color={color} center>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: sizes.touchTarget, justifyContent: 'center', paddingHorizontal: spacing.sm },
  faded: { opacity: 0.6 },
});
