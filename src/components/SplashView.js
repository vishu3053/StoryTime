import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion, ZoomIn } from 'react-native-reanimated';

import { colors, spacing } from '@/theme';
import { Art } from './art/Art';
import { Text } from './Text';

export const SPLASH_MS = 1200;

/** Purple screen with the fox, shown while the app gets ready. */
export function SplashView() {
  return (
    <View style={styles.screen} accessibilityLabel="StoryTime is loading">
      <StatusBar style="light" />
      <Animated.View
        entering={ZoomIn.springify().reduceMotion(ReduceMotion.System)}
        style={styles.circle}
      >
        <Art name="fox" size={150} />
      </Animated.View>
      <Animated.View entering={FadeIn.delay(350).reduceMotion(ReduceMotion.System)}>
        <Text variant="bigTitle" color={colors.white}>
          StoryTime
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
    backgroundColor: colors.primary,
  },
  circle: {
    width: 230,
    height: 230,
    borderRadius: 115,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
});
