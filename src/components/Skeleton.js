import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors, radius } from '@/theme';

/**
 * A softly pulsing box, shown where something is still loading.
 * It stays still when the phone is set to reduce motion.
 */
export function Skeleton({ style }) {
  const opacity = useSharedValue(1);
  const pulse = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  useEffect(() => {
    opacity.set(withRepeat(withTiming(0.45, { duration: 800 }), -1, true));
  }, [opacity]);

  return (
    <Animated.View
      accessible
      accessibilityLabel="Loading"
      accessibilityState={{ busy: true }}
      style={[styles.box, style, pulse]}
    />
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: radius.card, backgroundColor: colors.lavender },
});
