// Walks through the story screens as a child who is already chosen.
// Only the calls to Supabase are replaced.
import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import { FriendlyError } from '@/utils/errors';

jest.mock('@/services/supabase', () => ({
  supabase: {
    auth: {
      onAuthStateChange: (listener) => {
        listener('INITIAL_SESSION', { user: { id: 'p1' } });
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
    },
  },
}));
jest.mock('@/services/auth', () => ({ signOut: jest.fn() }));
jest.mock('@/services/profiles', () => ({
  fetchParentProfile: async () => ({ id: 'p1', consent_given_at: '2026-01-01' }),
  fetchChildren: async () => [
    { id: 'c1', nickname: 'Mira', avatar: 'fox', age_band: '5-6', favorite_topics: [] },
  ],
}));
jest.mock('@/services/stories', () => ({
  fetchStories: jest.fn(),
  fetchUnfinished: jest.fn(),
  searchStories: jest.fn(),
}));
jest.mock('expo-font', () => ({ useFonts: () => [true, null] }));
jest.mock('expo-sqlite/localStorage/install', () => {
  const saved = new Map();
  globalThis.localStorage = {
    getItem: (key) => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value),
    removeItem: (key) => saved.delete(key),
  };
});

const { fetchStories, fetchUnfinished, searchStories } = require('@/services/stories');
const { queryClient } = require('@/services/queryClient');
const { forgetFamily, useAppStore } = require('@/store/app');

const story = (id, title, category_id, age_band, reading_minutes, cover_art) => ({
  id,
  title,
  category_id,
  age_band,
  reading_minutes,
  cover_art,
  summary: `About ${title}.`,
  moral: 'Kindness',
});
const LION = story('s1', 'Loud Lion', 'animals', '5-6', 2, 'lion');
const BEAR = story('s2', 'Busy Bear', 'animals', '3-4', 1, 'bear');
const CAT = story('s3', 'Calm Cat', 'animals', '7-8', 3, 'cat');
const MOON = story('s4', 'Moon Walk', 'space', '9-10', 3, 'space');

const LION_CARD = 'Loud Lion, 2 min · Age 5 to 6';
const BEAR_CARD = 'Busy Bear, 1 min · Age 3 to 4';
const CAT_CARD = 'Calm Cat, 3 min · Age 7 to 8';

jest.useFakeTimers();
const settle = async (ms = 100) => {
  await act(async () => jest.advanceTimersByTimeAsync(ms));
  await act(async () => jest.advanceTimersByTimeAsync(100));
};
const press = async (name) => {
  await fireEvent.press(screen.getByLabelText(name));
  await settle();
};
// The app always starts by checking who is signed in, so go on from home.
const open = async (url) => {
  await renderRouter('./src/app', { initialUrl: '/' });
  await settle(2000);
  await settle(); // home is open now and loads its stories
  if (url === '/home') return;
  await act(async () => router.push(url));
  await settle();
};

beforeEach(() => {
  queryClient.clear();
  useAppStore.setState({ onboardingDone: true, selectedChildId: 'c1', recentSearches: [] });
  fetchStories.mockReset().mockResolvedValue([BEAR, CAT, LION, MOON]);
  fetchUnfinished.mockReset().mockResolvedValue([]);
  searchStories.mockReset().mockResolvedValue([LION]);
});

test('home shows the categories and a story of the day for this age', async () => {
  await open('/home');
  for (const name of ['Adventure', 'Animals', 'Fairy Tales', 'Dinosaurs', 'Space', 'Bedtime']) {
    expect(screen.getByLabelText(name)).toBeTruthy();
  }
  expect(screen.getByText('Story of the day')).toBeTruthy();
  expect(screen.getByLabelText(LION_CARD)).toBeTruthy(); // the only story for age 5 to 6
  expect(screen.queryByText('Continue listening')).toBeNull();
});

test('home shows unfinished stories, leaving out any that are gone', async () => {
  fetchUnfinished.mockResolvedValue([
    { story_id: 'withdrawn', page_no: 2 },
    { story_id: 's3', page_no: 4 },
  ]);
  await open('/home');
  expect(fetchUnfinished).toHaveBeenCalledWith('c1');
  expect(screen.getByText('Continue listening')).toBeTruthy();
  expect(screen.getByLabelText(CAT_CARD)).toBeTruthy();
});

test('home to category to story, with filters', async () => {
  await open('/home');
  await press('Animals');
  expect(screen).toHavePathname('/category/animals');
  expect(screen.getByLabelText(BEAR_CARD)).toBeTruthy();
  expect(screen.queryByText('Moon Walk')).toBeNull();

  await press('Under 3 min');
  expect(screen.queryByLabelText(CAT_CARD)).toBeNull();
  await press('5 to 6');
  expect(screen.queryByLabelText(BEAR_CARD)).toBeNull();
  await press('9 to 10');
  expect(screen.getByText(/No stories like that/)).toBeTruthy();
  await press('5 to 6');

  await press(LION_CARD);
  expect(screen).toHavePathname('/story/s1');
  expect(screen.getByText('About Loud Lion.')).toBeTruthy();
  expect(screen.getByText('Kindness')).toBeTruthy();
});

test('search waits until typing stops, and remembers what led to a story', async () => {
  await open('/search');
  const box = screen.getByLabelText('Search stories');
  for (const text of ['l', 'li', 'lio', 'lion ']) {
    await fireEvent.changeText(box, text);
    await act(async () => jest.advanceTimersByTimeAsync(100));
  }
  expect(searchStories).not.toHaveBeenCalled();
  await settle(400);
  expect(searchStories.mock.calls).toEqual([['lion']]);

  await press(LION_CARD);
  expect(screen).toHavePathname('/story/s1');
  expect(useAppStore.getState().recentSearches).toEqual(['lion']);
  await act(async () => forgetFamily());
  expect(useAppStore.getState().recentSearches).toEqual([]);
});

test('a search without results says so', async () => {
  searchStories.mockResolvedValue([]);
  await open('/search');
  await fireEvent.changeText(screen.getByLabelText('Search stories'), 'zebra');
  await settle(400);
  expect(screen.getByText(/No stories found/)).toBeTruthy();
});

test('loading shows placeholders', async () => {
  fetchStories.mockReturnValue(new Promise(() => {}));
  await open('/category/animals');
  expect(screen.getAllByLabelText('Loading').length).toBeGreaterThan(0);
});

test('a problem can be tried again', async () => {
  fetchStories.mockRejectedValue(new FriendlyError('No connection.'));
  await open('/category/animals');
  await settle(3000);
  expect(screen.getByText('No connection.')).toBeTruthy();
  fetchStories.mockResolvedValue([LION]);
  await press('Try again');
  expect(screen.getByLabelText(LION_CARD)).toBeTruthy();
});

test('unknown categories and stories do not break the app', async () => {
  await open('/category/nonsense');
  expect(screen).toHavePathname('/home');
});

test('a story that is gone says so', async () => {
  await open('/story/withdrawn');
  expect(screen.getByText(/not here any more/)).toBeTruthy();
});
