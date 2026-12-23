import { checkSupabaseEnv } from '@/utils/env';

const URL = 'https://abc.supabase.co';
const jwt = (role) => `x.${btoa(JSON.stringify({ role })).replace(/=+$/, '')}.y`;

test('accepts a URL with a publishable key', () => {
  expect(checkSupabaseEnv(`${URL}/ `, 'sb_publishable_1')).toEqual({
    ok: true,
    url: URL,
    key: 'sb_publishable_1',
  });
  expect(checkSupabaseEnv(URL, jwt('anon')).ok).toBe(true);
});

test('reports missing or malformed settings', () => {
  expect(checkSupabaseEnv(undefined, undefined).ok).toBe(false);
  expect(checkSupabaseEnv(URL, '').ok).toBe(false);
  expect(checkSupabaseEnv('abc', 'sb_publishable_1').ok).toBe(false);
});

test('refuses secret keys, old and new style', () => {
  expect(checkSupabaseEnv(URL, 'sb_secret_1').problem).toMatch(/SECRET/);
  expect(checkSupabaseEnv(URL, jwt('service_role')).problem).toMatch(/SECRET/);
});
