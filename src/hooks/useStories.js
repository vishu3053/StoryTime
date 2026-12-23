import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchStories, fetchUnfinished, searchStories } from '@/services/stories';
import { useSession } from '@/store/session';

const TEN_MINUTES = 10 * 60 * 1000; // stories rarely change

/** All approved stories. Home, the categories and the story screen share this list. */
export function useStories() {
  const userId = useSession((state) => state.userId);
  return useQuery({
    queryKey: ['stories', userId],
    queryFn: fetchStories,
    enabled: Boolean(userId),
    staleTime: TEN_MINUTES,
  });
}

export function useUnfinished(childId) {
  return useQuery({
    queryKey: ['unfinished', childId],
    queryFn: () => fetchUnfinished(childId),
    enabled: Boolean(childId),
  });
}

/** Searches once there are 2 letters. The old results stay until the new ones arrive. */
export function useStorySearch(words) {
  const userId = useSession((state) => state.userId);
  return useQuery({
    queryKey: ['search', userId, words.toLowerCase()],
    queryFn: () => searchStories(words),
    enabled: Boolean(userId) && words.length >= 2,
    placeholderData: keepPreviousData,
    staleTime: TEN_MINUTES,
  });
}
