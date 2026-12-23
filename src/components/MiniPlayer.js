import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { closeStory, togglePlay, useNarrator } from '@/services/narrator';
import { colors, spacing } from '@/theme';
import { storyMs, toStoryTime } from '@/utils/narration';
import { RoundButton } from './RoundButton';
import { StoryCover } from './StoryCover';
import { Text } from './Text';

/** The story from the audio player, as a small bar on the other screens. */
export function MiniPlayer({ atBottom = false }) {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const { story, mode, playing, pages, page, offset } = useNarrator();
  if (!story || mode !== 'listen') return null;

  const done = toStoryTime(pages, { page, offset }) / storyMs(pages);
  return (
    <View style={[styles.bar, atBottom && { paddingBottom: bottom }]}>
      <View style={styles.track}>
        <View style={[styles.done, { width: `${done * 100}%` }]} />
      </View>
      <View style={styles.row}>
        <Pressable
          onPress={() => router.push({ pathname: '/listen/[id]', params: { id: story.id } })}
          accessibilityRole="button"
          accessibilityLabel={`Open player, ${story.title}`}
          style={styles.story}
        >
          <StoryCover art={story.cover_art} size={48} />
          <Text variant="label" color={colors.white} numberOfLines={2} style={styles.title}>
            {story.title}
          </Text>
        </Pressable>
        <RoundButton
          icon={playing ? 'pause' : 'play'}
          label={playing ? 'Pause' : 'Play'}
          onPress={togglePlay}
        />
        <RoundButton
          icon="close"
          label="Close player"
          color={colors.white}
          background="transparent"
          onPress={closeStory}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.night },
  track: { height: 3, backgroundColor: colors.nightTrack },
  done: { height: 3, backgroundColor: colors.accent },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
  },
  story: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { flex: 1 },
});
