import 'expo-sqlite/localStorage/install';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Small choices that are remembered on this phone after the app is closed. */
export const useAppStore = create(
  persist(
    () => ({
      onboardingDone: false,
      selectedChildId: null,
      recentSearches: [],
      readerSize: 1, // 0 small, 1 normal, 2 large
    }),
    { name: 'storytime-app', storage: createJSONStorage(() => localStorage) },
  ),
);

export const finishOnboarding = () => useAppStore.setState({ onboardingDone: true });
export const selectChild = (id) => useAppStore.setState({ selectedChildId: id });

/** Next size of the words in the reader, starting again after the largest. */
export const changeReaderSize = () =>
  useAppStore.setState(({ readerSize }) => ({ readerSize: (readerSize + 1) % 3 }));

const MAX_RECENT = 5;

/** Puts these words first in the list of recent searches. */
export const rememberSearch = (words) =>
  useAppStore.setState(({ recentSearches }) => ({
    recentSearches: [words, ...recentSearches.filter((old) => old !== words)].slice(0, MAX_RECENT),
  }));

/** Forgets everything that belongs to one family. Used when signing out. */
export const forgetFamily = () =>
  useAppStore.setState({ selectedChildId: null, recentSearches: [] });
