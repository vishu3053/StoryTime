import { filterStories, storyDetails, storyOfTheDay } from '@/utils/stories';

const story = (id, category_id, age_band, reading_minutes) => ({
  id,
  category_id,
  age_band,
  reading_minutes,
});
const STORIES = [
  story('a', 'space', '3-4', 1),
  story('b', 'space', '5-6', 3),
  story('c', 'animals', '5-6', 2),
];
const ids = (filters) => filterStories(STORIES, filters).map(({ id }) => id);

test('filters can be combined, and empty filters allow everything', () => {
  expect(ids({})).toEqual(['a', 'b', 'c']);
  expect(ids({ categoryId: 'space' })).toEqual(['a', 'b']);
  expect(ids({ categoryId: 'space', ageBand: '5-6' })).toEqual(['b']);
  expect(ids({ short: true })).toEqual(['a', 'c']); // 3 minutes is not under 3
  expect(ids({ categoryId: 'animals', ageBand: '3-4' })).toEqual([]);
});

test('the story of the day fits the age, lasts all day and then changes', () => {
  const pick = (...when) => storyOfTheDay(STORIES, '5-6', new Date(...when)).id;
  const morning = pick(2026, 11, 24, 0, 1);
  expect(['b', 'c']).toContain(morning);
  expect(pick(2026, 11, 24, 23, 59)).toBe(morning);
  expect(pick(2026, 11, 25, 0, 1)).not.toBe(morning);
});

test('the story of the day copes with no story for that age, or none at all', () => {
  expect(STORIES).toContain(storyOfTheDay(STORIES, '9-10'));
  expect(storyOfTheDay([], '5-6')).toBeNull();
});

test('details show length and age', () => {
  expect(storyDetails(STORIES[1])).toBe('3 min · Age 5 to 6');
});
