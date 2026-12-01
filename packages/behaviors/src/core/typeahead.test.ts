/**
 * The typeahead in Node (P145, item 6), with a clock of its own: the timers are a parameter, so a
 * test moves time by hand. The comparison with the copies proves each search is identical.
 */
import { describe, expect, it } from 'vitest';
import { TYPEAHEAD_TIMEOUT, createTypeahead, findTypeahead } from './typeahead';

const FRUITS = ['apple', 'apricot', 'banana', 'blueberry', 'cherry', 'avocado'];

describe('findTypeahead', () => {
  it('finds the first item after the current one that starts with one letter, around the end', () => {
    expect(findTypeahead(FRUITS, 'b', 0)).toBe(2);
    expect(findTypeahead(FRUITS, 'a', 5)).toBe(0);
    expect(findTypeahead(FRUITS, 'a', 0)).toBe(1);
  });

  it('cycles through the items that start with a letter typed again', () => {
    expect(findTypeahead(FRUITS, 'aa', 0)).toBe(1);
    expect(findTypeahead(FRUITS, 'aaa', 1)).toBe(5);
  });

  it('searches several letters from the current item', () => {
    expect(findTypeahead(FRUITS, 'ap', 0)).toBe(0);
    expect(findTypeahead(FRUITS, 'apr', 0)).toBe(1);
    expect(findTypeahead(FRUITS, 'bl', 3)).toBe(3);
  });

  it('starts at the first item when none is current, or at the index as given', () => {
    expect(findTypeahead(FRUITS, 'av', -1)).toBe(5);
    expect(findTypeahead(['ab', 'ac', 'ab'], 'ab', -1)).toBe(0);
    expect(findTypeahead(['ab', 'ac', 'ab'], 'ab', -1, { start: 'index' })).toBe(2);
  });

  it('never matches a null label, and finds nothing for an empty search or list', () => {
    expect(findTypeahead([null, 'beta', null], 'b', -1)).toBe(1);
    expect(findTypeahead([null, null], 'b', 0)).toBe(-1);
    expect(findTypeahead(FRUITS, '', 0)).toBe(-1);
    expect(findTypeahead([], 'a', -1)).toBe(-1);
  });
});

/* The searches of the copies, as each component wrote them before P145. */
function selectOrTreeSelect(labels: readonly string[], typed: string, index: number): number {
  const repeated = [...typed].every((character) => character === typed[0]);
  const search = repeated ? (typed[0] ?? '') : typed;
  const first = index === -1 ? 0 : index + (repeated || typed.length === 1 ? 1 : 0);
  const ordered = [...labels.keys()].slice(first).concat([...labels.keys()].slice(0, first));
  return ordered.find((at) => (labels[at] as string).startsWith(search)) ?? -1;
}
function menus(labels: readonly string[], typed: string, from: number): number {
  const repeated = [...typed].every((character) => character === typed[0]);
  const search = repeated ? (typed[0] ?? '') : typed;
  const first = from + (repeated || typed.length === 1 ? 1 : 0);
  const ordered = [...labels.keys()].slice(first).concat([...labels.keys()].slice(0, first));
  return ordered.find((at) => (labels[at] as string).startsWith(search)) ?? -1;
}
function tree(labels: readonly (string | null)[], letter: string, index: number): number {
  const count = labels.length;
  for (let step = 1; step <= count; step += 1) {
    const at = (index + step) % count;
    if (labels[at]?.startsWith(letter) === true) return at;
  }
  return -1;
}

const LISTS: readonly (readonly string[])[] = [
  ['a'],
  ['ab', 'ac', 'ab'],
  ['b', 'a', 'a', 'b'],
  ['anna', 'ann', 'an', 'bob', 'bo', 'b'],
  ['x', 'y', 'z'],
  ['ä', 'a', 'ñ', 'a😀'],
];
const SEARCHES = ['a', 'aa', 'aaa', 'ab', 'an', 'ann', 'b', 'bb', 'bo', 'z', 'q', 'ä', '😀', 'a😀'];

describe('findTypeahead matches the copies it replaces', () => {
  for (const labels of LISTS) {
    it(`select and tree select over ${labels.join(', ')}`, () => {
      for (let from = -1; from < labels.length; from += 1) {
        for (const typed of SEARCHES) {
          expect(findTypeahead(labels, typed, from), `${typed} from ${String(from)}`).toBe(selectOrTreeSelect(labels, typed, from));
        }
      }
    });

    it(`the three menus over ${labels.join(', ')}`, () => {
      for (let from = -1; from < labels.length; from += 1) {
        for (const typed of SEARCHES) {
          expect(findTypeahead(labels, typed, from, { start: 'index' }), `${typed} from ${String(from)}`).toBe(menus(labels, typed, from));
        }
      }
    });

    it(`the tree, one letter, over ${labels.join(', ')} with rows that never match`, () => {
      const rows = labels.flatMap((label) => [label, null]);
      for (let from = 0; from < rows.length; from += 1) {
        for (const letter of ['a', 'b', 'z', 'ä']) {
          expect(findTypeahead(rows, letter, from), `${letter} from ${String(from)}`).toBe(tree(rows, letter, from));
        }
      }
    });
  }
});

/** A clock a test moves by hand. */
function manualClock() {
  let now = 0;
  let next = 1;
  const timers = new Map<number, { at: number; run: () => void }>();
  return {
    schedule: (run: () => void, milliseconds: number): number => {
      const handle = next;
      next += 1;
      timers.set(handle, { at: now + milliseconds, run });
      return handle;
    },
    cancel: (handle: unknown): void => {
      timers.delete(handle as number);
    },
    advance(milliseconds: number): void {
      now += milliseconds;
      for (const [handle, timer] of [...timers]) {
        if (timer.at <= now) {
          timers.delete(handle);
          timer.run();
        }
      }
    },
    get pending(): number {
      return timers.size;
    },
  };
}

describe('createTypeahead', () => {
  it('keeps the characters typed within the timeout, lowercased', () => {
    const clock = manualClock();
    const typeahead = createTypeahead({ timeout: 500, ...clock });
    expect(typeahead.type('A')).toBe('a');
    clock.advance(499);
    expect(typeahead.type('P')).toBe('ap');
    clock.advance(499);
    expect(typeahead.buffer).toBe('ap');
  });

  it('empties the buffer once the timeout passes after the last character', () => {
    const clock = manualClock();
    const typeahead = createTypeahead({ timeout: 1000, ...clock });
    typeahead.type('m');
    clock.advance(999);
    expect(typeahead.buffer).toBe('m');
    clock.advance(1);
    expect(typeahead.buffer).toBe('');
    expect(clock.pending).toBe(0);
  });

  it('waits 500 ms when no timeout is given, and the one given otherwise', () => {
    expect(TYPEAHEAD_TIMEOUT).toBe(500);
    const clock = manualClock();
    const typeahead = createTypeahead({ ...clock });
    typeahead.type('a');
    clock.advance(499);
    expect(typeahead.buffer).toBe('a');
    clock.advance(1);
    expect(typeahead.buffer).toBe('');
    const slow = createTypeahead({ timeout: 1000, ...clock });
    slow.type('a');
    clock.advance(999);
    expect(slow.buffer).toBe('a');
    clock.advance(1);
    expect(slow.buffer).toBe('');
  });

  it('keeps one timer at a time, and clear stops it', () => {
    const clock = manualClock();
    const typeahead = createTypeahead({ timeout: 500, ...clock });
    typeahead.type('a');
    typeahead.type('b');
    expect(clock.pending).toBe(1);
    typeahead.clear();
    expect(typeahead.buffer).toBe('');
    expect(clock.pending).toBe(0);
    typeahead.clear();
    expect(clock.pending).toBe(0);
  });

  it('works with a schedule that gives no handle, as a window that is gone', () => {
    const typeahead = createTypeahead({ timeout: 500, schedule: () => undefined, cancel: () => undefined });
    expect(typeahead.type('a')).toBe('a');
    expect(typeahead.type('b')).toBe('ab');
    typeahead.clear();
    expect(typeahead.buffer).toBe('');
  });
});
