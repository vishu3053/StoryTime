import { FriendlyError } from '@/utils/errors';
import { supabase } from './supabase';

function unwrap({ data, error }) {
  if (error) throw new FriendlyError(error);
  return data;
}

// Everything the lists need. The pages are loaded later, by the reader.
const SUMMARY = 'id, title, summary, moral, category_id, age_band, reading_minutes, cover_art';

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
