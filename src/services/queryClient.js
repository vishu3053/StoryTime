import { QueryClient } from '@tanstack/react-query';

// Remembers what was loaded from Supabase, so screens open without waiting again.
export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 60 * 1000 } },
});
