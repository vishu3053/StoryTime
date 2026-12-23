// The reader, the audio player and favorites, as a child who is already chosen.
// The calls to Supabase and the voice are replaced.
import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import * as Speech from 'expo-speech';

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
  fetchFavorites: jest.fn(),
  fetchPages: jest.fn(),
  fetchProgress: jest.fn(),
  fetchStories: jest.fn(),
  fetchUnfinished: jest.fn(),
  saveProgress: jest.fn(),
  setFavorite: jest.fn(),
}));
jest.mock('expo-font', () => ({ useFonts: () => [true, null] }));

const api = require('@/services/stories');
const { closeStory } = require('@/services/narrator');
const { queryClient } = require('@/services/queryClient');
const { selectChild, useAppStore } = require('@/store/app');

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
const LION_CARD = 'Loud Lion, 2 min · Age 5 to 6';
const PAGES = [
  { page_no: 1, text: 'Lion roared.', audio_ms: null },
  { page_no: 2, text: 'Birds hid.', audio_ms: null },
  { page_no: 3, text: 'Lion whispered.', audio_ms: null },
];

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

const voice = () => Speech.speak.mock.calls.at(-1)[1];
const say = async (news) => {
  await act(async () => news());
  await settle();
};
const WIDTH = 750; // of the pretend phone
const swipeTo = (page) =>
  fireEvent(screen.getByTestId('pages'), 'momentumScrollEnd', {
    nativeEvent: { contentOffset: { x: page * WIDTH } },
  });

beforeEach(async () => {
  await act(async () => closeStory());
  queryClient.clear();
  useAppStore.setState({ onboardingDone: true, selectedChildId: 'c1', readerSize: 1 });
  jest.clearAllMocks();
  api.fetchStories.mockResolvedValue([BEAR, LION]);
  api.fetchUnfinished.mockResolvedValue([]);
  api.fetchFavorites.mockResolvedValue([]);
  api.fetchPages.mockResolvedValue(PAGES);
  api.fetchProgress.mockResolvedValue(null);
  api.saveProgress.mockResolvedValue();
  api.setFavorite.mockResolvedValue();
});

test('the reader opens at the saved page, reads aloud and turns the page', async () => {
  api.fetchProgress.mockResolvedValue({ page_no: 2, position_ms: 0, completed: false });
  await open('/story/s1');
  await press('Read');
  expect(screen).toHavePathname('/read/s1');
  expect(screen.getByLabelText('Page').props.accessibilityValue.text).toBe('2 of 3');
  expect(Speech.speak).not.toHaveBeenCalled(); // reading aloud starts only when asked

  await press('Read aloud');
  expect(Speech.speak.mock.calls[0][0]).toBe('Birds hid.');
  await say(() => voice().onDone());
  expect(screen.getByLabelText('Page').props.accessibilityValue.text).toBe('3 of 3');
  expect(Speech.speak.mock.calls.at(-1)[0]).toBe('Lion whispered.');
  await press('Stop reading aloud');

  await press('Go back');
  expect(screen).toHavePathname('/story/s1');
  expect(api.saveProgress.mock.calls.at(-1)[0]).toMatchObject({ storyId: 's1', completed: true });
  expect(screen.queryByLabelText('Close player')).toBeNull(); // no mini-player after reading
});

test('swiping saves the page', async () => {
  await open('/read/s1');
  await swipeTo(1);
  await settle();
  expect(api.saveProgress.mock.calls.at(-1)[0]).toMatchObject({
    childId: 'c1',
    pageNo: 2,
    completed: false,
  });
});

test('the size of the words can be changed and is remembered', async () => {
  await open('/read/s1');
  await press('Size of the words');
  expect(useAppStore.getState().readerSize).toBe(2);
  await press('Size of the words');
  expect(useAppStore.getState().readerSize).toBe(0);
});

test('the player keeps going in the mini-player until it is closed', async () => {
  await open('/story/s1');
  await press('Listen');
  expect(screen).toHavePathname('/listen/s1');
  expect(Speech.speak).toHaveBeenCalledTimes(1);
  await press('Speed');
  expect(voice().rate).toBe(1.25);
  await press('Sleep timer');
  expect(screen.getByText('5 min')).toBeTruthy();

  await press('Go back');
  expect(screen.getByLabelText('Pause')).toBeTruthy();
  await press('Open player, Loud Lion');
  expect(screen).toHavePathname('/listen/s1');
  await press('Go back');
  await press('Go back');
  expect(screen).toHavePathname('/home');
  await press('Close player');
  expect(screen.queryByLabelText('Close player')).toBeNull();
  expect(Speech.stop).toHaveBeenCalled();
});

test('"Continue listening" goes straight to the player', async () => {
  api.fetchStories.mockResolvedValue([BEAR]);
  api.fetchUnfinished.mockResolvedValue([{ story_id: 's2', page_no: 2 }]);
  await open('/home');
  await fireEvent.press(screen.getAllByLabelText('Busy Bear, 1 min · Age 3 to 4')[0]);
  await settle();
  expect(screen).toHavePathname('/listen/s2');
  expect(Speech.speak).toHaveBeenCalled();
});

test('another child does not get the story that was playing', async () => {
  await open('/story/s1');
  await press('Listen');
  await press('Go back');
  await act(async () => selectChild('c2'));
  await settle();
  expect(screen.queryByLabelText('Close player')).toBeNull();
});

test('a story that cannot be loaded can be tried again', async () => {
  api.fetchPages.mockRejectedValue(new FriendlyError('No connection.'));
  await open('/listen/s1');
  await settle(3000);
  expect(screen.getByText('No connection.')).toBeTruthy();
  api.fetchPages.mockResolvedValue(PAGES);
  await press('Try again');
  expect(screen.getByLabelText('Play')).toBeTruthy();
});

test('the heart adds a story to Favorites', async () => {
  await open('/story/s1');
  api.fetchFavorites.mockResolvedValue(['s1']);
  await press('Favorite');
  expect(api.setFavorite.mock.calls[0][0]).toEqual({
    childId: 'c1',
    storyId: 's1',
    favorite: true,
  });
  await act(async () => router.dismissTo('/favorites'));
  await settle();
  expect(screen.getAllByLabelText(LION_CARD).length).toBeGreaterThan(0);
});

test('the heart goes back when saving fails', async () => {
  await open('/story/s1');
  api.setFavorite.mockRejectedValue(new FriendlyError('No connection.'));
  await press('Favorite');
  expect(screen.getByLabelText('Favorite').props.accessibilityState.selected).toBe(false);
});

test('Favorites explains itself when it is empty', async () => {
  await open('/favorites');
  expect(screen.getByText(/Tap the heart/)).toBeTruthy();
});
