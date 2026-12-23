// Reads and checks the settings from .env.local.

/**
 * Checks the two Supabase settings.
 * Returns { ok: true, url, key } or { ok: false, problem: 'what is wrong' }.
 */
export function checkSupabaseEnv(rawUrl, rawKey) {
  const url = (rawUrl ?? '').trim();
  const key = (rawKey ?? '').trim();

  if (!url || !key) {
    return { ok: false, problem: 'Add your Supabase URL and publishable key to .env.local.' };
  }
  if (!/^https?:\/\/[^\s/]+\/?$/.test(url)) {
    return {
      ok: false,
      problem: 'EXPO_PUBLIC_SUPABASE_URL should look like https://abc.supabase.co',
    };
  }
  // A secret key skips all database security rules, so it must never be in an app.
  if (isSecretKey(key)) {
    return {
      ok: false,
      problem:
        'That is a SECRET key. Use the publishable key, and replace the secret one in Supabase.',
    };
  }
  return { ok: true, url: url.replace(/\/$/, ''), key };
}

function isSecretKey(key) {
  if (key.startsWith('sb_secret_')) return true;

  // Older Supabase keys are JWTs: the middle part holds the role as base64 JSON.
  const payload = key.split('.')[1];
  if (!payload) return false;
  try {
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json).role === 'service_role';
  } catch {
    return false;
  }
}

// Expo replaces these exact expressions when it builds the app, so they must be
// written out in full: process.env[name] would not work.
export const supabaseEnv = checkSupabaseEnv(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);
