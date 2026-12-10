/** The four moves of a row menu: one place up or down, to the top or to the bottom. */
export type ReorderMove = 'up' | 'down' | 'top' | 'bottom';
/**
 * The index a move sends the item at `index` to, in a list of `count` items. `null` when the move
 * changes nothing (an end of the list, an index outside it): the caller hides or skips that move.
 */
export function findMoveTarget(count: number, index: number, move: ReorderMove): number | null {
  if (!Number.isInteger(index) || index < 0 || index >= count) {
    return null;
  }
  const target = move === 'up' ? index - 1 : move === 'down' ? index + 1 : move === 'top' ? 0 : count - 1;
  return target === index || target < 0 || target >= count ? null : target;
}
/** A new list with the item at `from` taken out and put at `to`. The list it receives is never changed. */
export function reorder<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  if (from === to || from < 0 || from >= next.length || to < 0 || to >= next.length) {
    return next;
  }
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved as T);
  return next;
}
/**
 * The index a dragged item lands on, from the middle of every row (in the order of the list, the
 * dragged row included, as measured) and the pointer position on the same axis: the number of rows
 * whose middle is before the pointer, so a pointer past the middle of a row goes after it.
 * The result is always inside `0..count-1`.
 */
export function findDropIndex(middles: readonly number[], pointer: number, from: number): number {
  const count = middles.length;
  if (count === 0) {
    return -1;
  }
  let before = 0;
  for (let index = 0; index < count; index += 1) {
    if (index !== from && (middles[index] as number) < pointer) {
      before += 1;
    }
  }
  return Math.min(Math.max(before, 0), count - 1);
}
