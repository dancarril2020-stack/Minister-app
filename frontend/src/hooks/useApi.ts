// Loads data for a screen and tracks whether it is loading, ready or failed.
import { useCallback, useEffect, useState } from 'react';

interface State<T> {
  data?: T;
  failed: boolean;
}

/** Pass a function defined outside the component, or a memoized one: a new function loads again. */
export function useApi<T>(load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({ failed: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Ignores an answer that arrives after the screen has closed or asked again.
    let current = true;
    load().then(
      (data) => current && setState({ data, failed: false }),
      () => current && setState({ failed: true }),
    );
    return () => {
      current = false;
    };
  }, [load, attempt]);

  const retry = useCallback(() => {
    setState({ failed: false });
    setAttempt((count) => count + 1);
  }, []);
  return { ...state, retry };
}
