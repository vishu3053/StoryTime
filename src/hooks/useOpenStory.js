import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';

import { openStory, play, useNarrator } from '@/services/narrator';
import { useSelectedChild } from './useFamily';
import { useStories } from './useStories';

/**
 * Gets the story in the address ready, for the reader ('read') or the player ('listen').
 * Returns the query to show while loading, and ready once the narrator has the story.
 */
export function useOpenStory(mode) {
  const { id, play: autoplay } = useLocalSearchParams();
  const { child } = useSelectedChild();
  const stories = useStories();
  const story = stories.data?.find((item) => item.id === id);

  const opening = useQuery({
    queryKey: ['open', mode, child?.id, id],
    queryFn: async () => {
      // With the sleep timer on, other stories for the same age follow.
      const queue = stories.data.filter((item) => item.age_band === story.age_band);
      await openStory({ story, childId: child.id, mode, queue });
      if (autoplay && !useNarrator.getState().playing) play();
      return true;
    },
    enabled: Boolean(child && story),
    staleTime: Infinity,
    gcTime: 0, // opening it again later must look up the latest place
  });

  const hasStory = useNarrator((state) => Boolean(state.story));
  return {
    query: stories.isSuccess ? opening : stories,
    gone: stories.isSuccess && !story,
    ready: opening.isSuccess && hasStory,
  };
}
