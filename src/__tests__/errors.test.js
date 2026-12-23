import { AuthRetryableFetchError } from '@supabase/supabase-js';

import { friendlyMessage } from '@/utils/errors';

test('a server error is not reported as a missing connection', () => {
  const error = new AuthRetryableFetchError('Error sending confirmation email', 500);
  expect(friendlyMessage(error)).toMatch(/server had a problem/);
});

test('a request that never arrived is reported as a missing connection', () => {
  const error = new AuthRetryableFetchError('Network request failed', 0);
  expect(friendlyMessage(error)).toMatch(/No connection/);
});
