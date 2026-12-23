import { supabaseEnv } from '@/utils/env';
import { FriendlyError } from '@/utils/errors';
import { supabase } from './supabase';

/** Runs one Supabase auth call and throws a FriendlyError if it fails. */
async function run(call) {
  if (!supabase) throw new FriendlyError(supabaseEnv.problem);
  const { data, error } = await call(supabase.auth);
  if (error) throw new FriendlyError(error);
  return data;
}

/** Creates the account and emails a code to confirm the address. */
export const signUp = (email, password) =>
  run((auth) => auth.signUp({ email: email.trim(), password }));

export const signIn = (email, password) =>
  run((auth) => auth.signInWithPassword({ email: email.trim(), password }));

/** Confirms a new account with the code from the email, which also signs in. */
export const confirmEmail = (email, code) =>
  run((auth) => auth.verifyOtp({ email, token: code.trim(), type: 'email' }));

export const resendConfirmation = (email) => run((auth) => auth.resend({ type: 'signup', email }));

/** Emails a code that allows choosing a new password. */
export const sendPasswordReset = (email) => run((auth) => auth.resetPasswordForEmail(email.trim()));

/** Checks that code. The guards in _layout.js then open the new password screen. */
export const checkResetCode = (email, code) =>
  run((auth) => auth.verifyOtp({ email, token: code.trim(), type: 'recovery' }));

export const changePassword = (password) => run((auth) => auth.updateUser({ password }));

export const signOut = () => run((auth) => auth.signOut({ scope: 'local' }));
