import { supabase } from './supabase';
import { FriendlyError } from '@/utils/errors';

// The database only ever returns this parent's own rows, so there is no need to
// filter by parent here. See supabase/migrations.

function unwrap({ data, error }) {
  if (error) throw new FriendlyError(error);
  return data;
}

export async function fetchParentProfile() {
  return unwrap(
    await supabase.from('parent_profiles').select('id, country, consent_given_at').single(),
  );
}

export async function giveConsent(countryCode) {
  unwrap(await supabase.rpc('give_parental_consent', { country_code: countryCode }));
}

export async function fetchChildren() {
  return unwrap(
    await supabase
      .from('child_profiles')
      .select('id, nickname, avatar, age_band, favorite_topics')
      .order('created_at'),
  );
}

/** Adds a child, or changes one when an id is given. */
export async function saveChild({ id, nickname, avatar, ageBand, topics }) {
  const row = {
    nickname: nickname.trim(),
    avatar,
    age_band: ageBand,
    favorite_topics: topics,
  };
  const table = supabase.from('child_profiles');
  unwrap(await (id ? table.update(row).eq('id', id) : table.insert(row)));
}

export async function deleteChild(id) {
  unwrap(await supabase.from('child_profiles').delete().eq('id', id));
}
