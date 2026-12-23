import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Art, Button, ScreenContainer, Text, TextButton } from '@/components';
import { finishOnboarding } from '@/store/app';
import { colors, spacing } from '@/theme';

export default function WelcomeScreen() {
  const router = useRouter();

  const goToSignIn = () => {
    finishOnboarding();
    router.push('/sign-in');
  };

  return (
    <ScreenContainer scroll dark background={colors.primary} style={styles.screen}>
      <View style={styles.scene}>
        <View style={styles.circle} />
        <Art name="fox" size={170} />
        <View style={styles.rocket}>
          <Art name="space" size={92} />
        </View>
        <View style={styles.moon}>
          <Art name="bed" size={76} />
        </View>
        <View style={styles.dino}>
          <Art name="dino" size={92} />
        </View>
      </View>

      <Text variant="bigTitle" color={colors.white} center>
        Every story is an adventure
      </Text>
      <Text color={colors.onPrimary} center>
        Discover, read and listen,{'\n'}at home or on the go.
      </Text>
      <View style={styles.buttons}>
        <Button title="Get started" variant="accent" onPress={() => router.push('/slides')} />
        <TextButton title="I already have an account" color={colors.white} onPress={goToSignIn} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, justifyContent: 'center', gap: spacing.lg },
  scene: {
    width: 334,
    height: 360,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    position: 'absolute',
    width: 290,
    height: 290,
    borderRadius: 145,
    backgroundColor: colors.primaryLight,
  },
  rocket: { position: 'absolute', left: 4, top: 30 },
  moon: { position: 'absolute', right: 2, top: 44 },
  dino: { position: 'absolute', right: 4, bottom: 26 },
  buttons: { gap: spacing.sm, marginTop: spacing.lg },
});
