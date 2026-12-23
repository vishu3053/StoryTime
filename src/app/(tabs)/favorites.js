import { ScreenContainer, StoryList, Text } from '@/components';
import { useSelectedChild } from '@/hooks/useFamily';
import { useFavorites, useStories } from '@/hooks/useStories';
import { spacing } from '@/theme';

export default function FavoritesScreen() {
  const { child } = useSelectedChild();
  const stories = useStories();
  const favorites = useFavorites(child?.id);

  // Looking them up in the approved list also drops stories that were withdrawn.
  const list = (favorites.data ?? [])
    .map((id) => stories.data?.find((story) => story.id === id))
    .filter(Boolean);

  return (
    <ScreenContainer edges={['top', 'left', 'right']} style={{ gap: spacing.md, paddingBottom: 0 }}>
      <Text variant="title">Favorites</Text>
      <StoryList
        query={stories.isSuccess ? favorites : stories}
        stories={list}
        emptyText="Tap the heart on a story you love, and it will wait for you here."
      />
    </ScreenContainer>
  );
}
