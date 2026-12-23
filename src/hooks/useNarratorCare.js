import { useEffect } from 'react';
import { AppState } from 'react-native';

import { closeStory, save } from '@/services/narrator';
import { useAppStore } from '@/store/app';

/** Keeps the narrator tidy for as long as the app is open. Use it once. */
export function useNarratorCare() {
  const childId = useAppStore((state) => state.selectedChildId);

  // Another child, or signing out: the story belongs to the child before.
  useEffect(() => closeStory, [childId]);

  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'background') save();
    });
    return () => listener.remove();
  }, []);
}
