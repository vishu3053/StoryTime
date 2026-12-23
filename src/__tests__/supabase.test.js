import { checkConnection, supabase } from '@/services/supabase';

// Pretend .env.local is filled in and the phone has storage; no real server is contacted.
jest.mock('expo-sqlite/localStorage/install', () => {
  globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
});
jest.mock('@/utils/env', () => ({
  supabaseEnv: { ok: true, url: 'https://abc.supabase.co', key: 'sb_publishable_1' },
}));

const realFetch = global.fetch;
afterEach(() => {
  global.fetch = realFetch;
});
afterAll(() => supabase.auth.stopAutoRefresh());

test('creates a client once the settings are filled in', () => {
  expect(supabase).not.toBeNull();
});

test('reports a working connection', async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200 });
  expect((await checkConnection()).status).toBe('connected');
  expect(global.fetch.mock.calls[0][0]).toBe('https://abc.supabase.co/auth/v1/settings');
});

test('explains a rejected key', async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 401 });
  expect((await checkConnection()).message).toMatch(/publishable key/);
});

test('explains when Supabase cannot be reached', async () => {
  global.fetch = jest.fn().mockRejectedValue(new Error('offline'));
  expect((await checkConnection()).message).toMatch(/Could not reach/);
});
