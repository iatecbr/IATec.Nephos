import { expect } from 'vitest';
import { userEvent } from 'vitest/browser';
import { focusedItem } from './focus';

/** How a set answers the arrows, as the WAI-ARIA pattern of the component says. */
export interface RovingFocusContract {
  /** The items the arrows reach, in order. Read again after each key. */
  readonly items: () => readonly HTMLElement[];
  /** `horizontal`: Left and Right only (toolbar, tabs). `both`: the four arrows (radio group). Default `horizontal`. */
  readonly orientation?: 'horizontal' | 'both';
  /** Home and End go to the ends. Default `true`. */
  readonly homeEnd?: boolean;
  /** `mirror`: Left and Right swap in right-to-left writing. `ignore`: they do not. Default `mirror`. */
  readonly rtl?: 'mirror' | 'ignore';
  /** Waits for the component after a key, when it moves the focus later. */
  readonly settle?: () => Promise<void>;
}

/**
 * Checks the roving focus of a set with real keys: one move per arrow with wrap at both ends, the
 * arrows of the other axis left alone, Home and End, a key with Control left alone, and Left and
 * Right in right-to-left writing. The expectations are written here, independent of the behavior,
 * so a broken behavior fails the contract. The page direction is put back afterwards.
 */
export async function expectRovingFocus(contract: RovingFocusContract): Promise<void> {
  const settle = contract.settle ?? (() => Promise.resolve());
  const items = contract.items();
  const count = items.length;
  expect(count, 'a roving set needs at least two items to check').toBeGreaterThanOrEqual(2);
  const name = (index: number): string => `item ${String(index)} of ${String(count)}`;
  const at = (): number => {
    const current = contract.items();
    const found = focusedItem(current);
    return found === undefined ? -1 : current.indexOf(found);
  };
  const press = async (keys: string): Promise<void> => {
    await userEvent.keyboard(keys);
    await settle();
  };
  const start = async (index: number): Promise<void> => {
    (contract.items()[index] as HTMLElement).focus();
    await settle();
    expect(at(), `the focus did not reach ${name(index)}`).toBe(index);
  };

  await start(0);
  for (let step = 1; step <= count; step += 1) {
    await press('{ArrowRight}');
    expect(at(), `ArrowRight ${String(step)} time(s) from the first item`).toBe(step % count);
  }
  await press('{ArrowLeft}');
  expect(at(), 'ArrowLeft from the first item wraps to the last').toBe(count - 1);
  await press('{ArrowLeft}');
  expect(at(), 'ArrowLeft moves back one item').toBe(count - 2);

  await start(0);
  if (contract.orientation === 'both') {
    await press('{ArrowDown}');
    expect(at(), 'ArrowDown moves forward one item').toBe(1);
    await press('{ArrowUp}{ArrowUp}');
    expect(at(), 'ArrowUp from the first item wraps to the last').toBe(count - 1);
  } else {
    await press('{ArrowDown}{ArrowUp}');
    expect(at(), 'ArrowDown and ArrowUp are not keys of a horizontal set').toBe(0);
  }

  await start(1);
  await press('{End}');
  if (contract.homeEnd === false) {
    expect(at(), 'End is not a key of this set').toBe(1);
  } else {
    expect(at(), 'End goes to the last item').toBe(count - 1);
    await press('{Home}');
    expect(at(), 'Home goes to the first item').toBe(0);
  }

  await start(0);
  await press('{Control>}{ArrowRight}{/Control}');
  expect(at(), 'a key with Control is left alone').toBe(0);

  const root = document.documentElement;
  const dir = root.getAttribute('dir');
  root.setAttribute('dir', 'rtl');
  try {
    await settle();
    await start(0);
    await press('{ArrowLeft}');
    expect(at(), 'ArrowLeft in right-to-left writing').toBe(contract.rtl === 'ignore' ? count - 1 : 1);
    await start(0);
    await press('{ArrowRight}');
    expect(at(), 'ArrowRight in right-to-left writing').toBe(contract.rtl === 'ignore' ? 1 : count - 1);
  } finally {
    if (dir === null) root.removeAttribute('dir');
    else root.setAttribute('dir', dir);
    await settle();
  }
}
