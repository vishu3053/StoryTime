import 'expo-sqlite/localStorage/install'; // gives the phone a localStorage, to stay signed in
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

import { supabaseEnv } from '@/utils/env';

// null until .env.local is filled in, so the app can still open and say what is missing.
export const supabase = supabaseEnv.ok
  ? createClient(supabaseEnv.url, supabaseEnv.key, {
      auth: {
        storage: localStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

// Only refresh the sign-in while the app is open on screen.
if (supabase) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

/**
 * Asks Supabase whether it is reachable with our URL and key.
 * Returns { status: 'missing' | 'connected' | 'error', message }.
 */
export async function checkConnection() {
  if (!supabaseEnv.ok) return { status: 'missing', message: supabaseEnv.problem };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${supabaseEnv.url}/auth/v1/settings`, {
      headers: { apikey: supabaseEnv.key },
      signal: controller.signal,
    });
    if (response.ok) return { status: 'connected', message: 'Connected to Supabase.' };
    if (response.status === 401) {
      return { status: 'error', message: 'Supabase did not accept the publishable key.' };
    }
    return { status: 'error', message: `Supabase answered with error ${response.status}.` };
  } catch {
    return {
      status: 'error',
      message: 'Could not reach Supabase. Check the URL and your internet.',
    };
  } finally {
    clearTimeout(timer);
  }
}
