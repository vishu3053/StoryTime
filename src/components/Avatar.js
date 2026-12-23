import { StyleSheet, View } from 'react-native';

import { radius } from '@/theme';
import { Art } from './art/Art';

// The animals a child can pick, each with its background color.
export const AVATARS = {
  fox: '#FFD9B0',
  bear: '#CDEFD9',
  cat: '#CFE3FF',
  owl: '#E3DCFF',
  lion: '#FFF0C2',
};

/** Round animal picture. Pass label to have screen readers announce it. */
export function Avatar({ name = 'fox', size = 46, label }) {
  const animal = AVATARS[name] ? name : 'fox';
  return (
    <View
      accessible={Boolean(label)}
      accessibilityRole={label ? 'image' : undefined}
      accessibilityLabel={label}
      style={[styles.circle, { width: size, height: size, backgroundColor: AVATARS[animal] }]}
    >
      <Art name={animal} size={size * 0.7} />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
