import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/theme';
import { Art } from './art/Art';
import { AVATARS } from './Avatar';

/** The background color that goes with a story's drawing. */
export const coverColor = (art) => AVATARS[art] ?? colors.category[art] ?? colors.lavender;

/** Square story picture. */
export function StoryCover({ art, size = 84 }) {
  return (
    <View style={[styles.cover, { width: size, height: size, backgroundColor: coverColor(art) }]}>
      <Art name={art} size={size * 0.7} />
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { borderRadius: radius.field, alignItems: 'center', justifyContent: 'center' },
});
