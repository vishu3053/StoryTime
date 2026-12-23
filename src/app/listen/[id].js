import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  HeartButton,
  Icon,
  LoadProblem,
  RoundButton,
  Scene,
  ScreenContainer,
  Scrubber,
  Skeleton,
  Text,
} from '@/components';
import { useOpenStory } from '@/hooks/useOpenStory';
import {
  seekTo,
  setSleepTimer,
  setSpeed,
  skip,
  togglePlay,
  useNarrator,
} from '@/services/narrator';
import { colors, fonts, sizes, spacing } from '@/theme';
import { storyMs, toStoryTime } from '@/utils/narration';

const SKIP_MS = 15 * 1000;
const SPEEDS = [0.75, 1, 1.25];
const SLEEP_MINUTES = [0, 5, 10, 15, 30];

/** The choice after this one, starting again after the last. */
const nextOf = (choices, now) => choices[(choices.indexOf(now) + 1) % choices.length];

export default function ListenScreen() {
  const { query, gone, ready } = useOpenStory('listen');
  const router = useRouter();

  if (ready) return <Player />;
  return (
    <ScreenContainer dark background={colors.night} style={styles.loading}>
      <RoundButton icon="back" label="Go back" onPress={() => router.back()} />
      {gone && (
        <Text center color={colors.onPrimary}>
          This story is not here any more.
        </Text>
      )}
      {query.isError && <LoadProblem query={query} />}
      {!gone && query.isPending && <Skeleton style={styles.skeleton} />}
    </ScreenContainer>
  );
}

function Player() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const { top } = useSafeAreaInsets();
  const { story, pages, page, offset, playing, speed, sleepMinutes } = useNarrator();
  if (!story) return null;

  return (
    <ScreenContainer dark background={colors.night} style={styles.screen}>
      <View style={[styles.scene, { top: -top }]}>
        <Scene story={story} width={width} height={height * 0.66 + top} night flip />
      </View>
      <View style={styles.top}>
        <RoundButton icon="back" label="Go back" onPress={() => router.back()} />
        <HeartButton storyId={story.id} />
      </View>

      <View style={styles.panel}>
        <Text variant="title" color={colors.white} center style={styles.title}>
          {story.title}
        </Text>
        <Text color={colors.nightText} center numberOfLines={1}>
          {story.summary}
        </Text>
        <Scrubber
          position={toStoryTime(pages, { page, offset })}
          duration={storyMs(pages)}
          onSeek={seekTo}
        />
        <View style={styles.controls}>
          <Pressable
            onPress={() => setSpeed(nextOf(SPEEDS, speed))}
            accessibilityRole="button"
            accessibilityLabel="Speed"
            accessibilityValue={{ text: `${speed}` }}
            style={styles.side}
          >
            <Text variant="cardTitle" color={colors.readerHighlight}>
              {speed}×
            </Text>
          </Pressable>
          <SkipButton text="−15" label="Back 15 seconds" onPress={() => skip(-SKIP_MS)} />
          <RoundButton
            icon={playing ? 'pause' : 'play'}
            label={playing ? 'Pause' : 'Play'}
            size={80}
            onPress={togglePlay}
          />
          <SkipButton text="+15" label="Forward 15 seconds" onPress={() => skip(SKIP_MS)} />
          <Pressable
            onPress={() => setSleepTimer(nextOf(SLEEP_MINUTES, sleepMinutes))}
            accessibilityRole="button"
            accessibilityLabel="Sleep timer"
            accessibilityValue={{ text: sleepMinutes ? `${sleepMinutes} minutes` : 'Off' }}
            style={styles.side}
          >
            <Icon name="moon" size={28} color={colors.readerHighlight} />
            <Text variant="label" color={colors.readerHighlight} style={styles.sleep}>
              {sleepMinutes ? `${sleepMinutes} min` : 'Off'}
            </Text>
          </Pressable>
        </View>
      </View>
    </ScreenContainer>
  );
}

function SkipButton({ text, label, onPress }) {
  return (
    <RoundButton
      label={label}
      size={52}
      background="transparent"
      style={styles.skip}
      onPress={onPress}
    >
      <Text color={colors.white} style={styles.skipText}>
        {text}
      </Text>
    </RoundButton>
  );
}

const styles = StyleSheet.create({
  loading: { gap: spacing.lg },
  skeleton: { height: 300, opacity: 0.2 },
  screen: { justifyContent: 'space-between' },
  scene: { position: 'absolute', left: 0, right: 0 },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  panel: { gap: spacing.sm },
  title: { fontSize: 27, lineHeight: 34 },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  side: {
    width: 62,
    minHeight: sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sleep: { fontSize: 14, lineHeight: 18 },
  skip: { borderWidth: 3, borderColor: colors.white },
  skipText: { fontFamily: fonts.heading, fontSize: 18, lineHeight: 24 },
});
