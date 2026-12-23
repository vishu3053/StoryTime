import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, shadows, sizes, spacing } from '@/theme';

/** Rounded box. Give it onPress (and an accessibilityLabel) to make it tappable. */
export function Card({ children, color = colors.white, onPress, style, ...props }) {
  const look = [styles.card, { backgroundColor: color }, color === colors.white && shadows.card];

  if (!onPress) {
    return (
      <View style={[look, style]} {...props}>
        {children}
      </View>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [look, pressed && styles.pressed, style]}
      {...props}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: sizes.touchTarget, borderRadius: radius.card, padding: spacing.lg },
  pressed: { opacity: 0.85 },
});
