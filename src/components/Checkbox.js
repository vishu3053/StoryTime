import { Pressable, StyleSheet, View } from 'react-native';

import { colors, sizes, spacing } from '@/theme';
import { Icon } from './art/Icon';
import { Text } from './Text';

export function Checkbox({ label, checked, onChange }) {
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      style={styles.row}
    >
      <View style={[styles.box, checked && styles.checked]}>
        {checked && <Icon name="check" size={24} color={colors.white} />}
      </View>
      <Text variant="label" color={colors.ink} style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: sizes.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  box: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 2.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: colors.primary },
  label: { flex: 1 },
});
