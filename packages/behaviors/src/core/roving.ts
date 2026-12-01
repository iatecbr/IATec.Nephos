import type { KeyInput } from './keys';

/** The arrows a set answers: Left and Right, Up and Down, or both pairs. */
export type Orientation = 'horizontal' | 'vertical' | 'both';

export interface NextIndexOptions {
  /** Which arrows move. Default `horizontal`. */
  readonly orientation?: Orientation;
  /** Right-to-left writing: Left and Right swap. Up and Down never do. Default `false`. */
  readonly rtl?: boolean;
  /** Home goes to the first item and End to the last. Default `true`. */
  readonly homeEnd?: boolean;
}

/**
 * The index an arrow, Home or End moves to in a set of `count` items, from the item at `from`, with
 * wrap at both ends: the roving focus of the WAI-ARIA toolbar, radio group and tabs patterns.
 *
 * - `undefined`: the key is not one of the set's; the caller leaves it alone.
 * - `-1`: the key is the set's, but the set is empty; the caller takes the key and moves nothing.
 *
 * `from` may be `-1`, an item that is not in the set: an arrow then counts from just before the
 * first item, so forward reaches the first item and backward the one before the last.
 * Modifiers are not read: the caller decides whether a key with Alt, Control or Meta is its own.
 */
export function nextIndex(count: number, from: number, input: KeyInput, options: NextIndexOptions = {}): number | undefined {
  const step = stepOf(input.key, options);
  if (step === undefined) {
    return undefined;
  }
  if (count <= 0) {
    return -1;
  }
  if (step === 'first') {
    return 0;
  }
  if (step === 'last') {
    return count - 1;
  }
  return (((from + step) % count) + count) % count;
}

function stepOf(key: string, options: NextIndexOptions): 1 | -1 | 'first' | 'last' | undefined {
  const orientation = options.orientation ?? 'horizontal';
  const horizontal = orientation !== 'vertical';
  const vertical = orientation !== 'horizontal';
  const rtl = options.rtl === true;
  if (horizontal && key === 'ArrowRight') {
    return rtl ? -1 : 1;
  }
  if (horizontal && key === 'ArrowLeft') {
    return rtl ? 1 : -1;
  }
  if (vertical && key === 'ArrowDown') {
    return 1;
  }
  if (vertical && key === 'ArrowUp') {
    return -1;
  }
  if (options.homeEnd !== false && key === 'Home') {
    return 'first';
  }
  if (options.homeEnd !== false && key === 'End') {
    return 'last';
  }
  return undefined;
}

/**
 * The item that holds the one Tab stop of a set: the first item that matches the first preference,
 * else the first that matches the next one, and so on; with no match, the first item. Each component
 * states its own order, as the selected item, the last focused item or the pressed one.
 */
export function pickTabStop<T>(items: readonly T[], ...preferences: readonly ((item: T) => boolean)[]): T | undefined {
  for (const prefers of preferences) {
    const found = items.find(prefers);
    if (found !== undefined) {
      return found;
    }
  }
  return items[0];
}
