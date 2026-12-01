/** How far PageUp and PageDown move the active option of a listbox. */
export const LISTBOX_PAGE_STEP = 10;

/**
 * The index the active descendant of a listbox moves to, `delta` options from `from`, without
 * wrapping: past either end it stays on the end. With no active option (`from` is `-1`), a step
 * forward goes to the first option and a step back to the last. `-1` when there is no option.
 */
export function stepIndex(count: number, from: number, delta: number): number {
  if (count <= 0) {
    return -1;
  }
  if (from === -1) {
    return delta > 0 ? 0 : count - 1;
  }
  return Math.min(Math.max(from + delta, 0), count - 1);
}
