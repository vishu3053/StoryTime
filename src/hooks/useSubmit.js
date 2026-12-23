import { useState } from 'react';

import { FriendlyError } from '@/utils/errors';

/**
 * Handles "busy" and "error" for a form button.
 * check returns a problem to show (or null); action does the work.
 */
export function useSubmit(action, check = () => null) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async () => {
    const problem = check();
    setError(problem);
    if (problem || busy) return;

    setBusy(true);
    try {
      await action();
    } catch (cause) {
      setError(cause instanceof FriendlyError ? cause.message : new FriendlyError(cause).message);
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, submit };
}
