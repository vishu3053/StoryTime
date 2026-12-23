import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { colors, spacing } from '@/theme';
import { Icon } from './art/Icon';
import { Button } from './Button';
import { ScreenContainer } from './ScreenContainer';
import { Text } from './Text';
import { TextButton } from './TextButton';
import { TextField } from './TextField';

export const HOLD_MS = 3000;

const RING = 98; // radius of the progress ring
const RING_LENGTH = 2 * Math.PI * RING;
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * Asks for a grown-up before something a child should not reach.
 *   <ParentalGate visible={open} onPass={...} onCancel={...} />
 */
export function ParentalGate({ visible, onPass, onCancel }) {
  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onCancel}>
      <SafeAreaProvider>
        <GateContent onPass={onPass} onCancel={onCancel} />
      </SafeAreaProvider>
    </Modal>
  );
}

function GateContent({ onPass, onCancel }) {
  const [asking, setAsking] = useState(false);

  return (
    <ScreenContainer scroll dark background={colors.ink} style={styles.screen}>
      <Text variant="title" color={colors.white} center>
        Grown-ups only
      </Text>
      {asking ? <Question onPass={onPass} /> : <HoldButton onPass={onPass} />}
      <View>
        <TextButton
          title={asking ? 'Press and hold instead' : 'Answer a question instead'}
          color={colors.onPrimary}
          onPress={() => setAsking(!asking)}
        />
        <TextButton title="Cancel" color={colors.onPrimary} onPress={onCancel} />
      </View>
    </ScreenContainer>
  );
}

function HoldButton({ onPass }) {
  const progress = useSharedValue(0);
  const timer = useRef(null);

  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: RING_LENGTH * (1 - progress.value),
  }));

  useEffect(() => () => clearTimeout(timer.current), []);

  const start = () => {
    progress.value = withTiming(1, { duration: HOLD_MS, easing: Easing.linear });
    timer.current = setTimeout(onPass, HOLD_MS);
  };
  const stop = () => {
    clearTimeout(timer.current);
    progress.value = withTiming(0, { duration: 200 });
  };

  return (
    <>
      <Text color={colors.onPrimary} center>
        Press and hold to continue
      </Text>
      <Pressable
        onPressIn={start}
        onPressOut={stop}
        accessibilityRole="button"
        accessibilityLabel="Press and hold for three seconds"
        style={styles.hold}
      >
        <Svg width={220} height={220} style={styles.ring}>
          <Circle cx={110} cy={110} r={RING} fill="none" stroke="#4B3D86" strokeWidth={14} />
          <AnimatedCircle
            cx={110}
            cy={110}
            r={RING}
            fill="none"
            stroke={colors.accent}
            strokeWidth={14}
            strokeLinecap="round"
            strokeDasharray={RING_LENGTH}
            animatedProps={ringProps}
          />
        </Svg>
        <View style={styles.lock}>
          <Icon name="lock" size={72} color={colors.white} />
        </View>
      </Pressable>
    </>
  );
}

const randomBetween = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const newQuestion = () => ({ a: randomBetween(12, 19), b: randomBetween(6, 9) });

function Question({ onPass }) {
  const [question, setQuestion] = useState(newQuestion);
  const [answer, setAnswer] = useState('');
  const [wrong, setWrong] = useState(false);

  const check = () => {
    if (Number(answer) === question.a * question.b) {
      onPass();
      return;
    }
    setWrong(true);
    setAnswer('');
    setQuestion(newQuestion());
  };

  return (
    <View style={styles.question}>
      <Text color={colors.onPrimary} center>
        {wrong ? 'Not quite. Try this one:' : 'Answer to continue'}
      </Text>
      <Text variant="bigTitle" color={colors.white} center>
        {`${question.a} × ${question.b} = ?`}
      </Text>
      <View style={styles.answer}>
        <TextField
          label="Your answer"
          value={answer}
          onChangeText={setAnswer}
          keyboardType="number-pad"
          maxLength={4}
        />
      </View>
      <Button title="Continue" variant="accent" onPress={check} disabled={!answer} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, justifyContent: 'center', gap: spacing.xxl },
  hold: { width: 220, height: 220, alignSelf: 'center', alignItems: 'center' },
  ring: { position: 'absolute', transform: [{ rotate: '-90deg' }] },
  lock: {
    width: 160,
    height: 160,
    marginTop: 30,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  question: { gap: spacing.lg },
  answer: { backgroundColor: colors.paper, borderRadius: 22, padding: spacing.lg },
});
