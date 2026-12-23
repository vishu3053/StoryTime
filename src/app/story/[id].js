import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import {
  Art,
  BackButton,
  Button,
  coverColor,
  LoadProblem,
  ScreenContainer,
  Skeleton,
  Text,
} from '@/components';
import { useStories } from '@/hooks/useStories';
import { colors, radius, spacing } from '@/theme';
import { ageLabel } from '@/utils/options';

export default function StoryScreen() {
  const { id } = useLocalSearchParams();
  const stories = useStories();
  const story = stories.data?.find((item) => item.id === id);

  if (!story) {
    return (
      <ScreenContainer style={styles.missing}>
        <BackButton />
        {stories.isPending && <Skeleton style={styles.skeleton} />}
        {stories.isError && <LoadProblem query={stories} />}
        {stories.isSuccess && <Text center>This story is not here any more.</Text>}
      </ScreenContainer>
    );
  }
  return <Details story={story} />;
}

function Details({ story }) {
  const { width, height } = useWindowDimensions();
  const picture = Math.min(width * 0.62, height * 0.32);

  return (
    <ScreenContainer
      scroll
      background={coverColor(story.cover_art)}
      edges={['top', 'left', 'right']}
      style={styles.screen}
    >
      <View style={styles.back}>
        <BackButton />
      </View>
      <View style={styles.picture}>
        <Art name={story.cover_art} size={picture} />
      </View>

      <View style={styles.sheet}>
        <Text variant="title">{story.title}</Text>
        <Text>{story.summary}</Text>
        <View style={styles.tags}>
          {[story.moral, `${story.reading_minutes} min`, ageLabel(story.age_band)].map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text variant="label" color={colors.ink}>
                {tag}
              </Text>
            </View>
          ))}
        </View>
        {/* The reader and the audio player come in Phase 3. */}
        <View style={styles.actions}>
          <Button title="Read" icon="book" disabled style={styles.action} />
          <Button title="Listen" icon="play" variant="accent" disabled style={styles.action} />
        </View>
        <Text variant="label" center>
          Coming soon
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  missing: { gap: spacing.lg },
  skeleton: { height: 300 },
  screen: { flexGrow: 1, paddingHorizontal: 0, paddingVertical: 0 },
  back: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm },
  picture: { alignItems: 'center', paddingBottom: spacing.xxl },
  sheet: {
    flexGrow: 1,
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxl,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    backgroundColor: colors.paper,
  },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tag: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    backgroundColor: colors.lavender,
  },
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1 },
});
