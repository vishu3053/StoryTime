import { Pressable, StyleSheet } from 'react-native';

import { colors, radius, sizes, spacing } from '@/theme';
import { Text } from './Text';

/** Small rounded choice, purple when selected. */
export function Chip({ title, selected, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ selected }}
      style={[styles.chip, selected && styles.selected]}
    >
      <Text variant="label" color={selected ? colors.white : colors.ink}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: sizes.touchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
});
