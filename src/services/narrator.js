// Reads one story at a time, for both the reader and the audio player.
// Screens show what is in useNarrator and call the functions below.
import { create } from 'zustand';

import { letterAt, pageMs, storyMs, timeOfLetter, toPlace, toStoryTime } from '@/utils/narration';
import { queryClient } from './queryClient';
import { fetchPages, fetchProgress, saveProgress } from './stories';
import { closeRecording, playRecording, speak, stopVoice } from './voice';

const SAVE_EVERY_MS = 5000;
const TEN_MINUTES = 10 * 60 * 1000;

const NOTHING = {
  story: null,
  pages: [],
  childId: null,
  mode: null, // 'read' (the reader) or 'listen' (the audio player)
  queue: [], // stories that may follow while the sleep timer runs
  page: 0,
  offset: 0, // milliseconds since the start of the page
  letter: null, // where the word being spoken starts, or null
  playing: false,
  finished: false,
  sleepMinutes: 0, // the sleep timer, 0 is off
  sleepAt: null, // when the sleep timer stops the story
};

export const useNarrator = create(() => ({ ...NOTHING, speed: 1 }));
const get = useNarrator.getState;
const set = useNarrator.setState;

// ------------------------------------------------------------------ opening

const loadPages = (storyId) =>
  queryClient.fetchQuery({
    queryKey: ['pages', storyId],
    queryFn: () => fetchPages(storyId),
    staleTime: TEN_MINUTES,
  });

let opening = 0; // only the story asked for last may open

/** Gets a story ready at the place where this child stopped. */
export async function openStory({ story, childId, mode, queue = [] }) {
  opening += 1;
  const mine = opening;
  const now = get();

  if (now.story?.id === story.id && now.childId === childId) {
    // Same story, such as from the player to the reader: keep the place.
    if (now.mode !== mode) {
      pause();
      set({ mode, queue, sleepMinutes: 0, sleepAt: null });
    }
    if (now.finished && !get().playing) set({ page: 0, offset: 0, finished: false });
    return true;
  }

  const [pages, progress] = await Promise.all([
    loadPages(story.id),
    fetchProgress(childId, story.id),
  ]);
  if (mine !== opening) return true;
  if (pages.length === 0) throw new Error('This story has no pages.');

  closeStory();
  const page = Math.min((progress?.page_no ?? 1) - 1, pages.length - 1);
  const unfinished = progress && !progress.completed;
  set({
    story,
    pages,
    childId,
    mode,
    queue,
    page: unfinished ? page : 0,
    offset: unfinished ? Math.min(progress.position_ms, pageMs(pages[page])) : 0,
  });
  return true;
}

/** Saves the place, stops the voice and forgets the story. */
export function closeStory() {
  opening += 1;
  if (!get().story) return;
  pause();
  closeRecording();
  set(NOTHING);
  moved = false;
}

/** Leaving the reader. Whoever got to the last page has finished the story. */
export function leaveReader() {
  const { mode, page, pages } = get();
  if (mode !== 'read') return;
  if (page === pages.length - 1) set({ finished: true });
  pause();
}

// ----------------------------------------------------------------- controls

export function play() {
  if (!get().story) return;
  if (get().finished) set({ page: 0, offset: 0, finished: false });
  set({ playing: true });
  startVoice();
}

export function pause() {
  stopVoice();
  set({ playing: false, letter: null });
  save({ refresh: true });
}

export const togglePlay = () => (get().playing ? pause() : play());

/** Goes to a page. When a story is being read aloud, it goes on from there. */
export function goToPage(page, offset = 0) {
  set({ page, offset, letter: null, finished: false });
  moved = true;
  save();
  if (get().playing) startVoice();
}

/** Goes to a time, counted from the start of the story. */
export function seekTo(ms) {
  const { page, offset } = toPlace(get().pages, ms);
  goToPage(page, offset);
}

export const skip = (ms) => seekTo(toStoryTime(get().pages, get()) + ms);

export function setSpeed(speed) {
  set({ speed });
  if (get().playing) startVoice();
}

/** Stops the story after this many minutes. Until then, more stories follow. 0 is off. */
export const setSleepTimer = (minutes) =>
  set({ sleepMinutes: minutes, sleepAt: minutes ? Date.now() + minutes * 60 * 1000 : null });

// ------------------------------------------------------------------ reading

function startVoice() {
  const { story, mode, pages, page, offset, speed } = get();
  moved = true;

  // The reader always uses the phone's voice: it tells which word it is at.
  if (story.audio_url && mode === 'listen') {
    playRecording({
      url: story.audio_url,
      fromMs: toStoryTime(pages, { page, offset }),
      rate: speed,
      title: story.title,
      onStatus: followRecording,
    }).catch(pause);
    return;
  }

  speak({
    text: pages[page].text,
    from: letterAt(pages[page], offset),
    rate: speed,
    onLetter: (letter) => {
      set({ letter });
      moveTo({ page, offset: timeOfLetter(pages[page], letter) });
    },
    onDone: () => {
      if (page === pages.length - 1) finish();
      else if (moveTo({ page: page + 1, offset: 0 })) startVoice();
    },
    onError: pause,
  });
}

function followRecording({ ms, playing, finished }) {
  if (finished) {
    finish();
    return;
  }
  if (!moveTo(toPlace(get().pages, ms))) return;
  // The lock screen has its own play and pause button.
  if (playing !== null && playing !== get().playing) {
    set({ playing });
    save({ refresh: true });
  }
}

/** Notes how far the voice is. Returns false when the sleep timer ended the story. */
function moveTo(place) {
  set(place);
  const { sleepAt } = get();
  if (sleepAt && Date.now() >= sleepAt) {
    setSleepTimer(0);
    pause();
    return false;
  }
  if (Date.now() - lastSave >= SAVE_EVERY_MS) save();
  return true;
}

function finish() {
  const { pages, sleepAt } = get();
  set({ ...toPlace(pages, storyMs(pages)), finished: true });
  pause();
  if (sleepAt && Date.now() < sleepAt) playNext();
}

async function playNext() {
  const { story, queue, childId, mode, sleepMinutes } = get();
  const next = queue[(queue.findIndex(({ id }) => id === story.id) + 1) % queue.length];
  if (!next || next.id === story.id) return;

  opening += 1;
  const mine = opening;
  const pages = await loadPages(next.id).catch(() => []);
  // Someone may have done something else while the pages were loading.
  if (mine !== opening || get().playing || pages.length === 0) return;
  closeRecording();
  const { sleepAt } = get();
  set({ ...NOTHING, story: next, pages, queue, childId, mode, sleepMinutes, sleepAt });
  play();
}

// ------------------------------------------------------------------- saving

let moved = false; // just opening a story does not count as starting it
let lastSave = 0;
let saving = Promise.resolve(); // one at a time, so an older place never wins

/** Saves the place. refresh also updates "Continue listening" on Home. */
export function save({ refresh = false } = {}) {
  const { story, childId, page, offset, finished } = get();
  if (!story || !(moved || finished)) return;
  lastSave = Date.now();

  const progress = {
    childId,
    storyId: story.id,
    pageNo: finished ? 1 : page + 1,
    positionMs: finished ? 0 : Math.round(offset),
    completed: finished,
  };
  saving = saving
    .then(() => saveProgress(progress))
    .then(() => refresh && queryClient.invalidateQueries({ queryKey: ['unfinished', childId] }))
    .catch(() => {}); // no connection: the next save, seconds later, tries again
}
