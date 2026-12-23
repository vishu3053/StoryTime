import { create } from 'zustand';

import { queryClient } from '@/services/queryClient';
import { supabase } from '@/services/supabase';
import { forgetFamily } from './app';

/** Who is signed in. Kept up to date by startSession(). */
export const useSession = create(() => ({
  status: 'loading', // loading, signedOut or signedIn
  userId: null,
  resettingPassword: false, // true after entering a "reset password" code
  pendingEmail: '', // the address we just sent an email to
}));

export const setPendingEmail = (email) => useSession.setState({ pendingEmail: email.trim() });
export const finishPasswordReset = () => useSession.setState({ resettingPassword: false });

/** Listens for sign-in and sign-out. Call once; returns a function that stops it. */
export function startSession() {
  if (!supabase) {
    useSession.setState({ status: 'signedOut' });
    return () => {};
  }

  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    if (!session) {
      // Leave nothing of this family behind for the next person who signs in.
      queryClient.clear();
      forgetFamily();
      useSession.setState({ status: 'signedOut', userId: null, resettingPassword: false });
      return;
    }
    useSession.setState((state) => ({
      status: 'signedIn',
      userId: session.user.id,
      resettingPassword: event === 'PASSWORD_RECOVERY' || state.resettingPassword,
    }));
  });
  return () => data.subscription.unsubscribe();
}
