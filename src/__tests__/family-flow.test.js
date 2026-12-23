// Walks through the real screens and route guards as a new parent.
// Only the calls to Supabase are replaced, with a small in-memory version.
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import { FriendlyError } from '@/utils/errors';

const mockServer = {};

jest.mock('@/services/supabase', () => ({
  supabase: {
    auth: {
      onAuthStateChange: (listener) => {
        mockServer.tell = listener;
        listener('INITIAL_SESSION', mockServer.session);
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
    },
  },
}));
jest.mock('@/services/auth', () => ({
  signUp: jest.fn(async () => ({ session: null })),
  signIn: jest.fn(),
  signOut: jest.fn(async () => mockServer.tell('SIGNED_OUT', null)),
  confirmEmail: jest.fn(async () => mockServer.tell('SIGNED_IN', { user: { id: 'p1' } })),
  checkResetCode: jest.fn(async () => mockServer.tell('PASSWORD_RECOVERY', { user: { id: 'p1' } })),
  changePassword: jest.fn(async () => {}),
  resendConfirmation: jest.fn(),
  sendPasswordReset: jest.fn(async () => {}),
}));
jest.mock('@/services/profiles', () => ({
  fetchParentProfile: jest.fn(async () => ({ ...mockServer.parent })),
  giveConsent: jest.fn(async (country) => {
    mockServer.parent = { id: 'p1', country, consent_given_at: '2026-01-01' };
  }),
  fetchChildren: jest.fn(async () => [...mockServer.children]),
  saveChild: jest.fn(async ({ id, nickname, avatar, ageBand, topics }) => {
    const row = { nickname, avatar, age_band: ageBand, favorite_topics: topics };
    if (id) Object.assign(mockServer.children[0], row);
    else mockServer.children.push({ id: `c${mockServer.children.length + 1}`, ...row });
  }),
  deleteChild: jest.fn(),
}));
jest.mock('@/services/stories', () => ({
  fetchStories: async () => [],
  fetchUnfinished: async () => [],
}));
jest.mock('expo-font', () => ({ useFonts: () => [true, null] }));
jest.mock('expo-sqlite/localStorage/install', () => {
  const saved = new Map();
  globalThis.localStorage = {
    getItem: (key) => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value),
    removeItem: (key) => saved.delete(key),
  };
});

const auth = require('@/services/auth');
const { queryClient } = require('@/services/queryClient');
const { useAppStore } = require('@/store/app');
const { useSession } = require('@/store/session');

const SESSION = { user: { id: 'p1' } };

jest.useFakeTimers();
// Runs twice: the first round may open a screen that starts loading its own data.
const settle = async (ms = 100) => {
  await act(async () => jest.advanceTimersByTimeAsync(ms));
  await act(async () => jest.advanceTimersByTimeAsync(100));
};
const press = async (name) => {
  await fireEvent.press(screen.getByLabelText(name));
  await settle();
};
const pressText = async (text) => {
  await fireEvent.press(screen.getByText(text));
  await settle();
};
const type = (label, text) => fireEvent.changeText(screen.getByLabelText(label), text);

async function openApp({ session = null, consent = false, children = [], url = '/' } = {}) {
  mockServer.session = session;
  mockServer.parent = { id: 'p1', consent_given_at: consent ? '2026-01-01' : null };
  mockServer.children = children;
  await renderRouter('./src/app', { initialUrl: url });
  await settle(2000);
}

beforeEach(() => {
  queryClient.clear();
  useAppStore.setState({ onboardingDone: false, selectedChildId: null });
  useSession.setState({
    status: 'loading',
    userId: null,
    resettingPassword: false,
    pendingEmail: '',
  });
});

const MIRA = { id: 'c1', nickname: 'Mira', avatar: 'fox', age_band: '5-6', favorite_topics: [] };

test('a new parent goes from welcome to a child profile', async () => {
  await openApp();
  expect(screen).toHavePathname('/welcome');
  await press('Get started');
  await press('Next');
  await pressText('Skip');
  expect(screen).toHavePathname('/sign-up');

  await type('Email', 'priya@example.com');
  await type('Password', 'test-pass-one');
  await type('Repeat password', 'test-pass-one');
  await press('Create account');
  expect(auth.signUp).not.toHaveBeenCalled(); // the box is not ticked yet
  await press('I am a parent or guardian, 18 or older');
  await press('Create account');
  expect(screen).toHavePathname('/verify-email');

  await type('Code', '12');
  await press('Continue');
  expect(auth.confirmEmail).not.toHaveBeenCalled(); // too short to be a code
  await type('Code', '123456');
  await press('Continue');
  expect(auth.confirmEmail).toHaveBeenCalledWith('priya@example.com', '123456');
  await settle(2000);
  expect(screen).toHavePathname('/parental-consent');

  await press('Country, not chosen');
  await type('Search', 'india');
  await pressText('India');
  await press('I am the parent or guardian and I give consent');
  await press('Continue');
  await settle(2000);
  expect(screen).toHavePathname('/who-is-listening');

  await press('Add a child');
  expect(screen).toHavePathname('/create-child');
  await type('Nickname', 'Mira');
  await press('5 to 6');
  await press('Save');
  expect(screen).toHavePathname('/who-is-listening');

  await press('Mira, Age 5 to 6');
  expect(screen).toHavePathname('/home');
  expect(screen.getByText('Hi, Mira')).toBeTruthy();
});

test('signed-out visitors cannot open family screens', async () => {
  await openApp({ url: '/who-is-listening' });
  expect(screen).toHavePathname('/welcome');
});

test('a parent without consent cannot open family screens', async () => {
  await openApp({ session: SESSION, url: '/create-child' });
  expect(screen).toHavePathname('/parental-consent');
});

test('the chosen child is remembered when the app opens again', async () => {
  await openApp();
  useAppStore.setState({ selectedChildId: 'c1' });
  await act(async () => {
    mockServer.parent.consent_given_at = '2026-01-01';
    mockServer.children = [MIRA];
    mockServer.tell('SIGNED_IN', SESSION);
  });
  await settle(2000);
  expect(screen).toHavePathname('/home');
});

test('adding a second child needs a grown-up', async () => {
  await openApp({ session: SESSION, consent: true, children: [MIRA] });
  expect(screen).toHavePathname('/who-is-listening');
  await press('Add a child');
  expect(screen).toHavePathname('/who-is-listening');
  await fireEvent(screen.getByLabelText('Press and hold for three seconds'), 'pressIn');
  await settle(3100);
  expect(screen).toHavePathname('/create-child');
});

test('a reset code leads to a new password, then opens the family', async () => {
  await openApp({ consent: true });
  await pressText('I already have an account');
  await pressText('Forgot password?');
  await type('Email', 'priya@example.com');
  await press('Send code');
  await type('Code', '654321');
  await press('Continue');
  await settle(2000);
  expect(screen).toHavePathname('/reset-password');
  await type('New password', 'test-pass-two');
  await type('Repeat new password', 'test-pass-two');
  await press('Save password');
  await settle(2000);
  expect(screen).toHavePathname('/who-is-listening');
});

test('signing in with an unconfirmed email leads to the email screen', async () => {
  auth.signIn.mockRejectedValueOnce(new FriendlyError({ code: 'email_not_confirmed' }));
  await openApp();
  await pressText('I already have an account');
  await type('Email', 'priya@example.com');
  await type('Password', 'test-pass-one');
  await press('Sign in');
  expect(screen).toHavePathname('/verify-email');
});

test('signing out forgets the family', async () => {
  await openApp({ session: SESSION, consent: true, children: [MIRA] });
  await press('Mira, Age 5 to 6');
  await act(async () => auth.signOut());
  await settle(2000);
  expect(screen).toHavePathname('/welcome');
  expect(useAppStore.getState().selectedChildId).toBeNull();
  const remembered = queryClient.getQueryCache().getAll();
  expect(remembered.filter((query) => query.state.data)).toEqual([]);
});
