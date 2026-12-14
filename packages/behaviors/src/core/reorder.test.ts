/** The move and the drop of a reordered list in Node (P145, item 6). */
import { describe, expect, it } from 'vitest';
import { findDropIndex, findMoveTarget, reorder } from './reorder';
describe('findMoveTarget', () => {
  it.each([
    [3, 1, 'up', 0],
    [3, 1, 'down', 2],
    [3, 2, 'top', 0],
    [3, 0, 'bottom', 2],
    [3, 0, 'up', null],
    [3, 0, 'top', null],
    [3, 2, 'down', null],
    [3, 2, 'bottom', null],
    [3, -1, 'down', null],
    [3, 3, 'up', null],
    [0, 0, 'down', null],
    [1, 0, 'bottom', null],
  ] as const)('count %i, index %i, %s goes to %s', (count, index, move, expected) => {
    expect(findMoveTarget(count, index, move)).toBe(expected);
  });
});
describe('reorder', () => {
  it('puts the item at the new place and keeps the others in order', () => {
    expect(reorder(['a', 'b', 'c', 'd'], 3, 0)).toEqual(['d', 'a', 'b', 'c']);
    expect(reorder(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
  });
  it('never changes the list it receives', () => {
    const items = ['a', 'b', 'c'];
    reorder(items, 0, 2);
    expect(items).toEqual(['a', 'b', 'c']);
  });
  it('returns a copy when nothing moves or an index is outside the list', () => {
    const items = ['a', 'b'];
    expect(reorder(items, 1, 1)).toEqual(['a', 'b']);
    expect(reorder(items, 1, 1)).not.toBe(items);
    expect(reorder(items, -1, 0)).toEqual(['a', 'b']);
    expect(reorder(items, 0, 5)).toEqual(['a', 'b']);
  });
});
describe('findDropIndex', () => {
  const middles = [10, 30, 50, 70];
  it('counts the other rows whose middle is before the pointer', () => {
    expect(findDropIndex(middles, 0, 2)).toBe(0);
    expect(findDropIndex(middles, 20, 2)).toBe(1);
    expect(findDropIndex(middles, 45, 0)).toBe(1);
    expect(findDropIndex(middles, 200, 0)).toBe(3);
  });
  it('keeps the item in place while the pointer is over its own row', () => {
    expect(findDropIndex(middles, 52, 2)).toBe(2);
    expect(findDropIndex(middles, 48, 2)).toBe(2);
  });
  it('answers -1 for an empty list', () => {
    expect(findDropIndex([], 5, 0)).toBe(-1);
  });
});
