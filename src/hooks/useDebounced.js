import { useEffect, useState } from 'react';

/** Follows value, but only after it has stopped changing for a moment. */
export function useDebounced(value, ms = 300) {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);

  return settled;
}
