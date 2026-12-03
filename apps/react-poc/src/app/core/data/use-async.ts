import { useCallback, useEffect, useRef, useState } from 'react';

/** What a read from the data is: loading, failed or with a value. The last value stays while the next one loads, so a table does not blink. */
export interface AsyncState<T> {
  readonly value: T | undefined;
  readonly error: unknown;
  /** A read is on its way, the first one or a later one. */
  readonly loading: boolean;
  /** Reads again with the same inputs. */
  readonly reload: () => void;
}

interface State<T> {
  readonly value: T | undefined;
  readonly error: unknown;
  readonly loading: boolean;
}

/**
 * Runs `load` when `inputs` change and when `reload` is called, and drops an answer that a newer read has replaced.
 *
 * `inputs` is the list of what `load` reads: give primitives or values that keep their identity between renders. `load` itself may be a new
 * function on each render, because the effect reads the latest one from a ref (advanced-use-latest) and does not depend on it.
 */
export function useAsync<T>(load: () => Promise<T>, inputs: readonly unknown[]): AsyncState<T> {
  const latest = useRef(load);
  useEffect(() => {
    latest.current = load;
  });
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<State<T>>({ value: undefined, error: undefined, loading: true });
  useEffect(() => {
    let current = true;
    /* Returning the same object when nothing changes bails out of the render: the first read starts already loading. */
    setState((previous) => (previous.loading && previous.error === undefined ? previous : { ...previous, error: undefined, loading: true }));
    latest.current().then(
      (value) => {
        if (current) setState({ value, error: undefined, loading: false });
      },
      (error: unknown) => {
        if (current) setState((previous) => ({ ...previous, error, loading: false }));
      },
    );
    return () => {
      current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `inputs` is the list of what the latest `load` reads.
  }, [...inputs, version]);
  const reload = useCallback(() => setVersion((value) => value + 1), []);
  return { ...state, reload };
}
