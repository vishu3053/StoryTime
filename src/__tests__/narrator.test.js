// The narrator with a pretend voice: each test says which words were spoken.
import * as Audio from 'expo-audio';
import * as Speech from 'expo-speech';

import * as narrator from '@/services/narrator';
import { queryClient } from '@/services/queryClient';
import { fetchPages, fetchProgress, saveProgress } from '@/services/stories';
import { clock, letterAt, splitWords, storyMs, toPlace, toStoryTime } from '@/utils/narration';

jest.mock('@/services/stories', () => ({
  fetchPages: jest.fn(),
  fetchProgress: jest.fn(),
  saveProgress: jest.fn(),
}));

const PAGES = [
  { page_no: 1, text: 'One little fox ran home.', audio_ms: 10000 },
  { page_no: 2, text: 'It was dark outside now.', audio_ms: 20000 },
  { page_no: 3, text: 'The end.', audio_ms: 4000 },
];
const FOX = { id: 'fox', title: 'Fox', audio_url: null };
const OWL = { id: 'owl', title: 'Owl', audio_url: null };
const RECORDED = { id: 'rec', title: 'Recorded', audio_url: 'https://example.test/rec.mp3' };

const state = narrator.useNarrator.getState;
const open = (story = FOX, mode = 'listen', extra) =>
  narrator.openStory({ story, childId: 'c1', mode, ...extra });
const flush = () => jest.advanceTimersByTimeAsync(1);
const spoken = () => Speech.speak.mock.calls.at(-1)[0];
const voice = () => Speech.speak.mock.calls.at(-1)[1];
const lastSave = () => saveProgress.mock.calls.at(-1)?.[0];

jest.useFakeTimers();
beforeEach(async () => {
  narrator.closeStory();
  await flush();
  narrator.setSpeed(1);
  queryClient.clear();
  jest.clearAllMocks();
  fetchPages.mockResolvedValue(PAGES);
  fetchProgress.mockResolvedValue(null);
  saveProgress.mockResolvedValue();
});

test('times turn into places and back', () => {
  expect(storyMs(PAGES)).toBe(34000);
  expect(toPlace(PAGES, 12000)).toEqual({ page: 1, offset: 2000 });
  expect(toStoryTime(PAGES, { page: 1, offset: 2000 })).toBe(12000);
  expect(toPlace(PAGES, -5)).toEqual({ page: 0, offset: 0 });
  expect(toPlace(PAGES, 99999)).toEqual({ page: 2, offset: 4000 });
  expect(clock(97000)).toBe('1:37');
  expect(splitWords('Hi, you!')).toEqual([
    { word: 'Hi,', start: 0 },
    { word: 'you!', start: 4 },
  ]);
  expect(letterAt(PAGES[0], 0)).toBe(0);
  expect(letterAt(PAGES[0], 3000)).toBe(4); // inside "little", so from its start
});

test('reads page after page, and marks the story as finished', async () => {
  await open();
  narrator.play();
  expect(spoken()).toBe(PAGES[0].text);
  voice().onBoundary({ charIndex: 4 });
  expect(state().letter).toBe(4);
  voice().onDone();
  expect(spoken()).toBe(PAGES[1].text);
  voice().onDone();
  voice().onDone();
  await flush();
  expect(state()).toMatchObject({ playing: false, finished: true });
  expect(lastSave()).toEqual({
    childId: 'c1',
    storyId: 'fox',
    pageNo: 1,
    positionMs: 0,
    completed: true,
  });
  narrator.play(); // again, from the start
  expect(state().page).toBe(0);
});

test('pausing continues at the same word, and late news from the voice is ignored', async () => {
  await open();
  narrator.play();
  const before = voice();
  before.onBoundary({ charIndex: 11 });
  narrator.pause();
  before.onDone(); // some phones report this after stopping
  expect(state().page).toBe(0);
  narrator.play();
  expect(spoken()).toBe('fox ran home.');
  voice().onBoundary({ charIndex: 4 });
  expect(state().letter).toBe(15); // counted from the start of the page
});

test('opens where the child stopped, and at the start of a finished story', async () => {
  fetchProgress.mockResolvedValue({ page_no: 2, position_ms: 5000, completed: false });
  await open();
  expect(state()).toMatchObject({ page: 1, offset: 5000, playing: false });

  narrator.closeStory();
  fetchProgress.mockResolvedValue({ page_no: 2, position_ms: 5000, completed: true });
  await open();
  expect(state()).toMatchObject({ page: 0, offset: 0 });

  narrator.closeStory();
  fetchProgress.mockResolvedValue({ page_no: 9, position_ms: 0, completed: false });
  await open(); // the story has become shorter
  expect(state().page).toBe(2);
});

test('saves every 5 seconds, but not for a story that was only opened', async () => {
  await open();
  narrator.save();
  await flush();
  expect(saveProgress).not.toHaveBeenCalled();

  narrator.play();
  await jest.advanceTimersByTimeAsync(5000);
  voice().onBoundary({ charIndex: 4 });
  await jest.advanceTimersByTimeAsync(2000);
  voice().onBoundary({ charIndex: 11 });
  await flush();
  expect(saveProgress).toHaveBeenCalledTimes(1);
  await jest.advanceTimersByTimeAsync(3000);
  voice().onBoundary({ charIndex: 15 });
  await flush();
  expect(saveProgress).toHaveBeenCalledTimes(2);
});

test('a failed save does not stop the next one', async () => {
  saveProgress.mockRejectedValueOnce(new Error('offline'));
  await open();
  narrator.goToPage(1);
  narrator.goToPage(2);
  await flush();
  expect(lastSave().pageNo).toBe(3);
});

test('skip, speed and going to a time', async () => {
  await open();
  narrator.play();
  narrator.skip(15000);
  expect(state()).toMatchObject({ page: 1, offset: 5000 });
  expect(spoken()).toBe('was dark outside now.');
  narrator.skip(-60000);
  expect(state()).toMatchObject({ page: 0, offset: 0 });
  narrator.setSpeed(0.75);
  expect(voice().rate).toBe(0.75);
});

test('without the sleep timer the story ends; with it another one follows until time is up', async () => {
  const finishStory = async () => {
    for (let page = state().page; page < 3; page += 1) voice().onDone();
    await flush();
  };
  await open(FOX, 'listen', { queue: [FOX, OWL] });
  narrator.play();
  await finishStory();
  expect(state()).toMatchObject({ playing: false, story: FOX });

  narrator.setSleepTimer(10);
  narrator.play();
  await finishStory();
  expect(state()).toMatchObject({ playing: true, story: OWL, sleepMinutes: 10 });

  await jest.advanceTimersByTimeAsync(10 * 60 * 1000);
  voice().onBoundary({ charIndex: 4 });
  expect(state()).toMatchObject({ playing: false, story: OWL, sleepMinutes: 0, sleepAt: null });
});

test('going from the player to the reader keeps the place', async () => {
  await open();
  narrator.goToPage(1);
  await open(FOX, 'read');
  expect(state()).toMatchObject({ mode: 'read', page: 1 });
  expect(fetchProgress).toHaveBeenCalledTimes(1);
});

test('leaving the reader on the last page finishes the story', async () => {
  await open(FOX, 'read');
  narrator.goToPage(1);
  narrator.leaveReader();
  await flush();
  expect(lastSave().completed).toBe(false);
  narrator.goToPage(2);
  narrator.leaveReader();
  await flush();
  expect(lastSave().completed).toBe(true);
  await open(FOX, 'read');
  expect(state().page).toBe(0);
});

test('only the story asked for last opens', async () => {
  let answer;
  fetchProgress.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
  const first = open(FOX);
  await open(OWL);
  answer(null);
  await first;
  expect(state().story).toBe(OWL);
});

describe('a recording', () => {
  let player;
  let report;
  beforeEach(() => {
    player = {
      addListener: jest.fn((_name, listener) => {
        report = (status) => listener({ isLoaded: true, isBuffering: false, ...status });
        return { remove: jest.fn() };
      }),
      setActiveForLockScreen: jest.fn(),
      clearLockScreenControls: jest.fn(),
      seekTo: jest.fn(async () => {}),
      setPlaybackRate: jest.fn(),
      play: jest.fn(),
      pause: jest.fn(),
      remove: jest.fn(),
    };
    Audio.createAudioPlayer.mockReturnValue(player);
  });

  test('plays in the player, follows its time and shows on the lock screen', async () => {
    fetchProgress.mockResolvedValue({ page_no: 2, position_ms: 1000, completed: false });
    await open(RECORDED);
    narrator.play();
    await flush();
    expect(Speech.speak).not.toHaveBeenCalled();
    expect(player.seekTo).toHaveBeenCalledWith(11);
    expect(player.play).toHaveBeenCalled();
    expect(player.setActiveForLockScreen.mock.calls[0][1].title).toBe('Recorded');

    report({ currentTime: 31, playing: true });
    expect(state()).toMatchObject({ page: 2, offset: 1000, playing: true });
    report({ currentTime: 31, playing: false, isBuffering: true });
    expect(state().playing).toBe(true); // only waiting for the internet
    report({ currentTime: 31, playing: false }); // paused on the lock screen
    expect(state().playing).toBe(false);
    report({ currentTime: 31.5, playing: true });
    expect(state().playing).toBe(true);
    report({ currentTime: 34, playing: false, didJustFinish: true });
    expect(state().finished).toBe(true);
    narrator.closeStory();
    expect(player.remove).toHaveBeenCalled();
  });

  test('is not used in the reader, which needs to know each word', async () => {
    await open(RECORDED, 'read');
    narrator.play();
    expect(Audio.createAudioPlayer).not.toHaveBeenCalled();
    expect(spoken()).toBe(PAGES[0].text);
  });
});
