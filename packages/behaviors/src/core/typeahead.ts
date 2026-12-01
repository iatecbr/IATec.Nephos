/** Where a search starts when no item is current (`from` is `-1`). */
export type TypeaheadStart = 'first' | 'index';

export interface FindTypeaheadOptions {
  /**
   * `first` (default): with no current item, the search starts at the first one.
   * `index`: `from` is used as it is, so `-1` with a search of several letters looks at the last
   * item first, as the menus do today.
   */
  readonly start?: TypeaheadStart;
}

/**
 * The index of the item that `typed` points to, or `-1`: the typeahead of the WAI-ARIA listbox,
 * menu and tree patterns.
 *
 * `labels` are already in the case the search compares (the caller lowercases them in its locale);
 * a `null` label is an item that never matches. A search of one letter, or the same letter typed
 * again, starts after the current item and looks for the first letter, so repeating it cycles
 * through the items that start with it; a search of several letters starts at the current item.
 * The search goes around the end.
 */
export function findTypeahead(
  labels: readonly (string | null)[],
  typed: string,
  from: number,
  options: FindTypeaheadOptions = {},
): number {
  if (typed === '' || labels.length === 0) {
    return -1;
  }
  /* The rule of the copies it replaces, unit for unit: `repeated` by code point, the rest by UTF-16 unit. */
  const repeated = [...typed].every((character) => character === typed[0]);
  const search = repeated ? (typed[0] ?? '') : typed;
  const after = repeated || typed.length === 1 ? 1 : 0;
  const first = from === -1 && options.start !== 'index' ? 0 : from + after;
  const count = labels.length;
  /* `slice` takes a negative start from the end: the same order as the copies it replaces. */
  const begin = first < 0 ? Math.max(count + first, 0) : Math.min(first, count);
  for (let offset = 0; offset < count; offset += 1) {
    const index = (begin + offset) % count;
    if (labels[index]?.startsWith(search) === true) {
      return index;
    }
  }
  return -1;
}

/** Starts a timer and returns its handle; the caller passes its window's `setTimeout`. */
export type Schedule = (run: () => void, milliseconds: number) => unknown;
/** Stops a timer by its handle. */
export type Cancel = (handle: unknown) => void;

/** How long typed characters stay together when the caller gives no `timeout`, in milliseconds (P91). */
export const TYPEAHEAD_TIMEOUT = 500;

export interface TypeaheadOptions {
  /** How long typed characters stay together, in milliseconds. Default `TYPEAHEAD_TIMEOUT`. */
  readonly timeout?: number;
  readonly schedule: Schedule;
  readonly cancel: Cancel;
}

export interface Typeahead {
  /** The characters typed so far, lowercased in the locale of the runtime. */
  readonly buffer: string;
  /** Adds a character, starts the wait again and returns the new buffer. */
  type(character: string): string;
  /** Empties the buffer and stops the wait. */
  clear(): void;
}

/** The buffer of a typeahead: the characters typed within `timeout` of each other. */
export function createTypeahead(options: TypeaheadOptions): Typeahead {
  let buffer = '';
  let handle: unknown;
  const stop = (): void => {
    if (handle !== undefined) {
      options.cancel(handle);
      handle = undefined;
    }
  };
  return {
    get buffer() {
      return buffer;
    },
    type(character) {
      stop();
      buffer += character.toLocaleLowerCase();
      handle = options.schedule(() => {
        buffer = '';
        handle = undefined;
      }, options.timeout ?? TYPEAHEAD_TIMEOUT);
      return buffer;
    },
    clear() {
      stop();
      buffer = '';
    },
  };
}
