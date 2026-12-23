import { FriendlyError } from '@/utils/errors';
import { supabase } from './supabase';

function unwrap({ data, error }) {
  if (error) throw new FriendlyError(error);
  return data;
}

// Everything the lists need. The pages are loaded later, by the reader.
const SUMMARY =
  'id, title, summary, moral, category_id, age_band, reading_minutes, cover_art, audio_url';

/**
 * Every story a child may see, by title. The "approved" filter matters: the
 * database also lets parents read their own AI stories before they approve them.
 */
export async function fetchStories() {
  return unwrap(
    await supabase.from('stories').select(SUMMARY).eq('status', 'approved').order('title'),
  );
}

/** Stories that contain all the words. The database only searches approved ones. */
export async function searchStories(words) {
  return unwrap(await supabase.rpc('search_stories', { search: words }).select(SUMMARY));
}

/** The stories this child started but did not finish, last opened first. */
export async function fetchUnfinished(childId) {
  return unwrap(
    await supabase
      .from('progress')
      .select('story_id, page_no')
      .eq('child_id', childId)
      .eq('completed', false)
      .order('updated_at', { ascending: false })
      .limit(5),
  );
}

export async function fetchPages(storyId) {
  return unwrap(
    await supabase
      .from('story_pages')
      .select('page_no, text, audio_ms')
      .eq('story_id', storyId)
      .order('page_no'),
  );
}

/** Where this child stopped in this story, or null when it was never started. */
export async function fetchProgress(childId, storyId) {
  return unwrap(
    await supabase
      .from('progress')
      .select('page_no, position_ms, completed')
      .eq('child_id', childId)
      .eq('story_id', storyId)
      .maybeSingle(),
  );
}

/** position_ms counts from the start of the page, not of the story. */
export async function saveProgress({ childId, storyId, pageNo, positionMs, completed }) {
  unwrap(
    await supabase.from('progress').upsert({
      child_id: childId,
      story_id: storyId,
      page_no: pageNo,
      position_ms: positionMs,
      completed,
    }),
  );
}

/** The ids of this child's favorite stories, newest first. */
export async function fetchFavorites(childId) {
  const rows = unwrap(
    await supabase
      .from('favorites')
      .select('story_id')
      .eq('child_id', childId)
      .order('created_at', { ascending: false }),
  );
  return rows.map((row) => row.story_id);
}

export async function setFavorite({ childId, storyId, favorite }) {
  const row = { child_id: childId, story_id: storyId };
  const table = supabase.from('favorites');
  unwrap(
    favorite
      ? await table.upsert(row, { ignoreDuplicates: true })
      : await table.delete().match(row),
  );
}
