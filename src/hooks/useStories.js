import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchFavorites,
  fetchStories,
  fetchUnfinished,
  searchStories,
  setFavorite,
} from '@/services/stories';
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

export function useFavorites(childId) {
  return useQuery({
    queryKey: ['favorites', childId],
    queryFn: () => fetchFavorites(childId),
    enabled: Boolean(childId),
  });
}

/** Adds or removes a favorite. The heart changes at once, and back again if saving fails. */
export function useSetFavorite(childId) {
  const queryClient = useQueryClient();
  const queryKey = ['favorites', childId];
  return useMutation({
    mutationFn: ({ storyId, favorite }) => setFavorite({ childId, storyId, favorite }),
    onMutate: async ({ storyId, favorite }) => {
      await queryClient.cancelQueries({ queryKey });
      const before = queryClient.getQueryData(queryKey);
      const others = (before ?? []).filter((id) => id !== storyId);
      queryClient.setQueryData(queryKey, favorite ? [storyId, ...others] : others);
      return before;
    },
    onError: (_error, _change, before) => queryClient.setQueryData(queryKey, before),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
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
