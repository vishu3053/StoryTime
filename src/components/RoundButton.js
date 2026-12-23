import { Pressable, StyleSheet } from 'react-native';

import { colors, radius, sizes } from '@/theme';
import { Icon } from './art/Icon';

/** A round button with an icon, or with anything else as children. */
export function RoundButton({
  icon,
  label,
  onPress,
  size = sizes.touchTarget,
  iconSize = size * 0.5,
  color = colors.ink,
  background = colors.white,
  children,
  style,
  ...props
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.button,
        { width: size, height: size, backgroundColor: background },
        pressed && styles.pressed,
        style,
      ]}
      {...props}
    >
      {icon ? <Icon name={icon} size={iconSize} color={color} /> : children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.8 },
});
