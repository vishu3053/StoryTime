import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';
import { storyDetails } from '@/utils/stories';
import { Icon } from './art/Icon';
import { Card } from './Card';
import { StoryCover } from './StoryCover';
import { Text } from './Text';

/**
 * One story in a list. Opens the story; onOpen runs just before that.
 * With listen, it goes straight to the audio player instead.
 */
export function StoryCard({ story, onOpen, listen = false }) {
  const router = useRouter();

  const open = () => {
    onOpen?.();
    if (listen) router.push({ pathname: '/listen/[id]', params: { id: story.id, play: 1 } });
    else router.push({ pathname: '/story/[id]', params: { id: story.id } });
  };

  return (
    <Card
      onPress={open}
      accessibilityLabel={`${story.title}, ${storyDetails(story)}`}
      style={styles.card}
    >
      <StoryCover art={story.cover_art} />
      <View style={styles.words}>
        <Text variant="cardTitle">{story.title}</Text>
        <Text style={styles.details}>{storyDetails(story)}</Text>
      </View>
      <View style={styles.play}>
        <Icon name="play" size={20} color={colors.primary} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  words: { flex: 1, gap: spacing.xs },
  details: { fontSize: 15, lineHeight: 20 },
  play: {
    width: 46,
    height: 46,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.lavender,
  },
});
