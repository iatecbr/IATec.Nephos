import { ref, shallowRef, watchEffect, type Ref, type ShallowRef } from 'vue';
/** What a read from the data is: loading, failed or with a value. The last value stays while the next one loads, so a table does not blink. */
export interface AsyncState<T> {
  readonly value: ShallowRef<T | undefined>;
  readonly error: ShallowRef<unknown>;
  /** A read is on its way, the first one or a later one. */
  readonly loading: Ref<boolean>;
  /** Reads again with the same inputs. */
  readonly reload: () => void;
}
/**
 * Runs `load` now, when what it reads changes and when `reload` is called, and drops an answer that a newer read has replaced. `load` reads
 * its inputs, refs or getters, in its first synchronous lines, so the effect that calls it follows them.
 */
export function useAsync<T>(load: () => Promise<T>): AsyncState<T> {
  const value = shallowRef<T>();
  const error = shallowRef<unknown>();
  const loading = ref(true);
  const version = ref(0);
  watchEffect((onCleanup) => {
    void version.value;
    let current = true;
    onCleanup(() => {
      current = false;
    });
    loading.value = true;
    error.value = undefined;
    load().then(
      (answer) => {
        if (!current) return;
        value.value = answer;
        loading.value = false;
      },
      (reason: unknown) => {
        if (!current) return;
        error.value = reason;
        loading.value = false;
      },
    );
  });
  return { value, error, loading, reload: () => (version.value += 1) };
}
