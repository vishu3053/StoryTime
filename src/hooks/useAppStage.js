import { useSession } from '@/store/session';
import { useParentProfile } from './useFamily';

/**
 * Decides which part of the app may be open right now:
 * loading, error, signedOut, resetPassword, consent or family.
 */
export function useAppStage() {
  const status = useSession((state) => state.status);
  const resettingPassword = useSession((state) => state.resettingPassword);
  const profile = useParentProfile();

  if (status !== 'signedIn') return status;
  if (resettingPassword) return 'resetPassword';
  if (profile.data) return profile.data.consent_given_at ? 'family' : 'consent';
  return profile.isError ? 'error' : 'loading';
}
