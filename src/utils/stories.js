import { ageLabel } from './options';

export const SHORT_MINUTES = 3; // "Under 3 min" in the category list

const DAY_MS = 24 * 60 * 60 * 1000;

/** The line under a story title, such as "2 min · Age 5 to 6". */
export const storyDetails = (story) => `${story.reading_minutes} min · ${ageLabel(story.age_band)}`;

/** Narrows a list. Leave a filter out (or null) to allow everything. */
export function filterStories(stories, { categoryId = null, ageBand = null, short = false }) {
  return stories.filter(
    (story) =>
      (!categoryId || story.category_id === categoryId) &&
      (!ageBand || story.age_band === ageBand) &&
      (!short || story.reading_minutes < SHORT_MINUTES),
  );
}

/**
 * Picks one story for today, for the child's age when there is one.
 * It stays the same all day and moves to the next story at midnight.
 */
export function storyOfTheDay(stories, ageBand, now = new Date()) {
  const forAge = filterStories(stories, { ageBand });
  const choices = forAge.length > 0 ? forAge : stories;
  if (choices.length === 0) return null;
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY_MS);
  return choices[day % choices.length];
}
