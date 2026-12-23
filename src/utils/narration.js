// Works out times and words for reading aloud. A place in a story is a page
// (counted from 0) and the milliseconds since the start of that page.

const MS_PER_LETTER = 70; // a calm voice, used when a page has no recording

export const pageMs = (page) => page.audio_ms || Math.max(1000, page.text.length * MS_PER_LETTER);

export const storyMs = (pages) => pages.reduce((total, page) => total + pageMs(page), 0);

/** Milliseconds from the start of the story to this place. */
export const toStoryTime = (pages, { page, offset }) => storyMs(pages.slice(0, page)) + offset;

/** The opposite: the page and offset at this time. Stays inside the story. */
export function toPlace(pages, ms) {
  let left = Math.max(0, ms);
  for (let page = 0; page < pages.length; page += 1) {
    const length = pageMs(pages[page]);
    if (left < length) return { page, offset: left };
    left -= length;
  }
  const last = pages.length - 1;
  return { page: last, offset: pageMs(pages[last]) };
}

/** Splits text into words, each with the position of its first letter. */
export const splitWords = (text) =>
  [...text.matchAll(/\S+/g)].map((match) => ({ word: match[0], start: match.index }));

/** The start of the word at this moment, so the voice never begins halfway a word. */
export function letterAt(page, offset) {
  const letter = (offset / pageMs(page)) * page.text.length;
  const started = splitWords(page.text).filter(({ start }) => start <= letter);
  return started.at(-1)?.start ?? 0;
}

export const timeOfLetter = (page, letter) => (letter / page.text.length) * pageMs(page);

/** 97000 becomes "1:37". */
export function clock(ms) {
  const seconds = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
