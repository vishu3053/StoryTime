import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, sizes, spacing } from '@/theme';
import { Icon } from './art/Icon';
import { Text } from './Text';

const LOOKS = {
  primary: { background: colors.primary, text: colors.white },
  accent: { background: colors.accent, text: colors.ink },
  secondary: { background: colors.lavender, text: colors.primary },
};

/** Big rounded button. variant: primary, accent or secondary. icon is a name from drawings.js. */
export function Button({ title, icon, onPress, variant = 'primary', loading, disabled, style }) {
  const look = LOOKS[variant];
  const inactive = Boolean(disabled || loading);

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive, busy: Boolean(loading) }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: look.background },
        pressed && styles.pressed,
        inactive && styles.inactive,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={look.text} />
      ) : (
        <View style={styles.row}>
          {icon && <Icon name={icon} size={24} color={look.text} />}
          <Text variant="button" color={look.text} center>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: sizes.button, // may grow when the phone uses large text
    borderRadius: radius.full,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  pressed: { opacity: 0.85 },
  inactive: { opacity: 0.5 },
});
