/**
 * Tests of `nph-open-change` (DSA-142, P148): the event `nph-dialog` fires once the entry has finished
 * and once the exit has finished. They prove when it fires, how many times, with which detail and in
 * which order against `nph-close`, which stays the cancelable moment. The tests of P87 live in
 * `nph-dialog.test.ts` and stay untouched.
 */
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cdp, page, userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '../../tokens/generated/tokens.css';
import { NPH_DIALOG_CLOSE_EVENT, NPH_DIALOG_OPEN_CHANGE_EVENT, NphDialog } from './nph-dialog';
import type { NphDialogCloseDetail, NphDialogOpenChangeDetail } from './nph-dialog';
import type { NphButton } from '../nph-button/nph-button';

const WIDE = { width: 1280, height: 800 };
const NARROW = { width: 414, height: 896 };

beforeAll(async () => {
  await page.viewport(WIDE.width, WIDE.height);
  await document.fonts.load('400 14px "Noto Sans"');
  await document.fonts.ready;
});
afterAll(async () => {
  await page.viewport(NARROW.width, NARROW.height);
});
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

/** Every event of the dialog, in the order it fired. */
type Seen = Array<{ name: string; detail: unknown }>;

async function mount(): Promise<NphDialog> {
  const trigger = document.createElement('button');
  trigger.id = 'trigger';
  trigger.textContent = 'Open';
  const dialog = document.createElement('nph-dialog');
  dialog.heading = 'Edit profile';
  dialog.closeLabel = 'Close';
  dialog.innerHTML = '<input aria-label="Name">';
  document.body.append(trigger, dialog);
  trigger.focus();
  await dialog.updateComplete;
  return dialog;
}

function record(dialog: NphDialog): Seen {
  const seen: Seen = [];
  for (const name of [NPH_DIALOG_CLOSE_EVENT, NPH_DIALOG_OPEN_CHANGE_EVENT]) {
    dialog.addEventListener(name, (event) => {
      seen.push({ name, detail: (event as CustomEvent).detail });
    });
  }
  return seen;
}

const openChanges = (seen: Seen): NphDialogOpenChangeDetail[] =>
  seen.filter((entry) => entry.name === NPH_DIALOG_OPEN_CHANGE_EVENT).map((entry) => entry.detail as NphDialogOpenChangeDetail);

function panelOf(dialog: NphDialog): HTMLDialogElement {
  const panel = dialog.shadowRoot?.querySelector('dialog');
  if (!panel) throw new Error('no <dialog>');
  return panel;
}

/** The duration the panel has right now, in ms: the one the CSS gives the entry or the exit. */
function duration(dialog: NphDialog): number {
  return Number.parseFloat(getComputedStyle(panelOf(dialog)).transitionDuration) * 1000;
}

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** Lets a transition that is `ms` long finish, with room for the timers. */
const afterTransition = (ms: number): Promise<void> => wait(ms + 150);

describe('nph-open-change: the entry', () => {
  it('has the name nph-open-change', () => {
    expect(NPH_DIALOG_OPEN_CHANGE_EVENT).toBe('nph-open-change');
  });

  it('fires once with open true after the entry has finished, not before', async () => {
    const dialog = await mount();
    const seen = record(dialog);
    dialog.open = true;
    await dialog.updateComplete;
    const entry = duration(dialog);
    expect(entry).toBeGreaterThan(0);
    expect(openChanges(seen)).toEqual([]);
    await vi.waitFor(() => expect(openChanges(seen)).toHaveLength(1), { timeout: 2000 });
    expect(openChanges(seen)).toEqual([{ open: true, source: 'none' }]);
    await afterTransition(entry);
    expect(openChanges(seen)).toHaveLength(1);
  });

  it('is a plain report: it bubbles, crosses the shadow root and cannot be canceled', async () => {
    const dialog = await mount();
    const events: Event[] = [];
    document.body.addEventListener(NPH_DIALOG_OPEN_CHANGE_EVENT, (event) => events.push(event));
    dialog.open = true;
    await vi.waitFor(() => expect(events).toHaveLength(1), { timeout: 2000 });
    expect(events[0]?.bubbles).toBe(true);
    expect(events[0]?.composed).toBe(true);
    expect(events[0]?.cancelable).toBe(false);
  });

  it('an update while it is open does not fire it again', async () => {
    const dialog = await mount();
    const seen = record(dialog);
    dialog.open = true;
    await vi.waitFor(() => expect(openChanges(seen)).toHaveLength(1), { timeout: 2000 });
    dialog.heading = 'Another title';
    dialog.description = 'And a description';
    await dialog.updateComplete;
    await afterTransition(duration(dialog));
    expect(openChanges(seen)).toHaveLength(1);
  });

  it('connected already open, it fires open true once', async () => {
    const dialog = document.createElement('nph-dialog');
    dialog.heading = 'Edit profile';
    dialog.closeLabel = 'Close';
    dialog.open = true;
    const seen = record(dialog);
    document.body.append(dialog);
    await vi.waitFor(() => expect(openChanges(seen)).toHaveLength(1), { timeout: 2000 });
    expect(openChanges(seen)).toEqual([{ open: true, source: 'none' }]);
  });

  it('setting open to the value it already has fires nothing', async () => {
    const dialog = await mount();
    const seen = record(dialog);
    dialog.open = false;
    await dialog.updateComplete;
    await wait(100);
    expect(seen).toEqual([]);
    dialog.open = true;
    await vi.waitFor(() => expect(openChanges(seen)).toHaveLength(1), { timeout: 2000 });
    dialog.open = true;
    await dialog.updateComplete;
    await afterTransition(duration(dialog));
    expect(openChanges(seen)).toHaveLength(1);
  });

  it('an invalid dialog draws nothing and fires nothing', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const dialog = await mount();
    dialog.heading = '';
    const seen = record(dialog);
    dialog.open = true;
    await dialog.updateComplete;
    await wait(500);
    expect(seen).toEqual([]);
  });

  it('when the browser refuses to show it, nothing opened and nothing is said', async () => {
    const dialog = await mount();
    const seen = record(dialog);
    vi.spyOn(panelOf(dialog), 'showModal').mockImplementationOnce(() => {
      throw new DOMException('refused', 'InvalidStateError');
    });
    dialog.open = true;
    await dialog.updateComplete;
    await wait(500);
    expect(seen).toEqual([]);
  });
});

describe('nph-open-change: the exit', () => {
  it('open false from code fires once with open false and source none, after the window left', async () => {
    const dialog = await mount();
    dialog.open = true;
    await dialog.updateComplete;
    const seen = record(dialog);
    await vi.waitFor(() => expect(dialog.shadowRoot?.querySelector('dialog')?.hasAttribute('data-open')).toBe(true));
    await wait(duration(dialog) + 100);
    let windowOpenWhenSaid: boolean | null = null;
    dialog.addEventListener(NPH_DIALOG_OPEN_CHANGE_EVENT, () => {
      windowOpenWhenSaid = panelOf(dialog).open;
    });
    dialog.open = false;
    await dialog.updateComplete;
    expect(openChanges(seen).filter((change) => !change.open)).toEqual([]);
    await vi.waitFor(() => expect(openChanges(seen).filter((change) => !change.open)).toHaveLength(1), { timeout: 2000 });
    expect(openChanges(seen).at(-1)).toEqual({ open: false, source: 'none' });
    expect(windowOpenWhenSaid).toBe(false);
    expect(seen.some((entry) => entry.name === NPH_DIALOG_CLOSE_EVENT)).toBe(false);
  });

  it('Esc: nph-close first, then nph-open-change with source escape', async () => {
    const dialog = await mount();
    await userEvent.click(document.getElementById('trigger') as HTMLElement);
    dialog.open = true;
    await vi.waitFor(() => expect(dialog.shadowRoot?.querySelector('dialog')?.matches(':modal')).toBe(true));
    await wait(450);
    const seen = record(dialog);
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(openChanges(seen)).toHaveLength(1), { timeout: 2000 });
    expect(seen.map((entry) => entry.name)).toEqual([NPH_DIALOG_CLOSE_EVENT, NPH_DIALOG_OPEN_CHANGE_EVENT]);
    expect((seen[0]?.detail as NphDialogCloseDetail).source).toBe('escape');
    expect(openChanges(seen)).toEqual([{ open: false, source: 'escape' }]);
  });

  it('the close button: source close-button', async () => {
    const dialog = await mount();
    dialog.open = true;
    await vi.waitFor(() => expect(dialog.shadowRoot?.querySelector('dialog')?.matches(':modal')).toBe(true));
    await wait(450);
    const seen = record(dialog);
    await userEvent.click(dialog.shadowRoot?.querySelector('nph-button.close') as NphButton);
    await vi.waitFor(() => expect(openChanges(seen)).toHaveLength(1), { timeout: 2000 });
    expect(openChanges(seen)).toEqual([{ open: false, source: 'close-button' }]);
  });

  it('the veil with close-on-backdrop: source backdrop', async () => {
    const dialog = await mount();
    dialog.closeOnBackdrop = true;
    dialog.open = true;
    await vi.waitFor(() => expect(dialog.shadowRoot?.querySelector('dialog')?.matches(':modal')).toBe(true));
    await wait(450);
    const seen = record(dialog);
    await userEvent.click(document.body, { position: { x: 2, y: 2 }, force: true });
    await vi.waitFor(() => expect(openChanges(seen)).toHaveLength(1), { timeout: 2000 });
    expect(openChanges(seen)).toEqual([{ open: false, source: 'backdrop' }]);
  });

  it('requestClose gives its own source, open-key or command-run', async () => {
    const dialog = await mount();
    dialog.open = true;
    await vi.waitFor(() => expect(dialog.shadowRoot?.querySelector('dialog')?.matches(':modal')).toBe(true));
    await wait(450);
    const seen = record(dialog);
    expect(dialog.requestClose('command-run')).toBe(true);
    await vi.waitFor(() => expect(openChanges(seen)).toHaveLength(1), { timeout: 2000 });
    expect(openChanges(seen)).toEqual([{ open: false, source: 'command-run' }]);
  });

  it('a close that nph-close cancels fires no nph-open-change', async () => {
    const dialog = await mount();
    dialog.open = true;
    await vi.waitFor(() => expect(dialog.shadowRoot?.querySelector('dialog')?.matches(':modal')).toBe(true));
    await wait(450);
    dialog.addEventListener(NPH_DIALOG_CLOSE_EVENT, (event) => event.preventDefault());
    const seen = record(dialog);
    await userEvent.click(dialog.shadowRoot?.querySelector('nph-button.close') as NphButton);
    await wait(500);
    expect(openChanges(seen)).toEqual([]);
    expect(dialog.open).toBe(true);
  });

  it('a close the person asked for and a later close from code do not share the source', async () => {
    const dialog = await mount();
    dialog.open = true;
    await vi.waitFor(() => expect(dialog.shadowRoot?.querySelector('dialog')?.matches(':modal')).toBe(true));
    await wait(450);
    const seen = record(dialog);
    await userEvent.click(dialog.shadowRoot?.querySelector('nph-button.close') as NphButton);
    await vi.waitFor(() => expect(openChanges(seen)).toHaveLength(1), { timeout: 2000 });
    dialog.open = true;
    await vi.waitFor(() => expect(openChanges(seen)).toHaveLength(2), { timeout: 2000 });
    await wait(450);
    dialog.open = false;
    await vi.waitFor(() => expect(openChanges(seen)).toHaveLength(3), { timeout: 2000 });
    expect(openChanges(seen)).toEqual([
      { open: false, source: 'close-button' },
      { open: true, source: 'none' },
      { open: false, source: 'none' },
    ]);
  });

  it('opened again during the exit, it stays open and the exit says nothing', async () => {
    const dialog = await mount();
    dialog.open = true;
    await vi.waitFor(() => expect(dialog.shadowRoot?.querySelector('dialog')?.matches(':modal')).toBe(true));
    await wait(450);
    const seen = record(dialog);
    dialog.open = false;
    await dialog.updateComplete;
    dialog.open = true;
    await dialog.updateComplete;
    await wait(600);
    expect(dialog.open).toBe(true);
    expect(openChanges(seen)).toEqual([]);
  });

  it('closed before the entry finished, it fires no open true, and the exit still fires open false', async () => {
    const dialog = await mount();
    const seen = record(dialog);
    dialog.open = true;
    await dialog.updateComplete;
    dialog.open = false;
    await dialog.updateComplete;
    await vi.waitFor(() => expect(openChanges(seen)).toHaveLength(1), { timeout: 2000 });
    await wait(600);
    expect(openChanges(seen)).toEqual([{ open: false, source: 'none' }]);
  });

  it('closed and opened again before the entry finished, it fires open true once', async () => {
    const dialog = await mount();
    const seen = record(dialog);
    dialog.open = true;
    await dialog.updateComplete;
    dialog.open = false;
    await dialog.updateComplete;
    dialog.open = true;
    await dialog.updateComplete;
    await wait(800);
    expect(openChanges(seen)).toEqual([{ open: true, source: 'none' }]);
  });

  it('removed during the exit, it says open false once and never again', async () => {
    const dialog = await mount();
    dialog.open = true;
    await vi.waitFor(() => expect(dialog.shadowRoot?.querySelector('dialog')?.matches(':modal')).toBe(true));
    await wait(450);
    const seen = record(dialog);
    dialog.open = false;
    await dialog.updateComplete;
    dialog.remove();
    await wait(600);
    expect(openChanges(seen)).toEqual([{ open: false, source: 'none' }]);
  });

  it('removed while open, it says open false once', async () => {
    const dialog = await mount();
    dialog.open = true;
    await vi.waitFor(() => expect(dialog.shadowRoot?.querySelector('dialog')?.matches(':modal')).toBe(true));
    await wait(450);
    const seen = record(dialog);
    dialog.remove();
    await wait(300);
    expect(openChanges(seen)).toEqual([{ open: false, source: 'none' }]);
  });
});

describe('nph-open-change: motion', () => {
  it('with reduced motion, it waits for motion/reduced-duration, not for the entry or the exit', async () => {
    const session = cdp();
    try {
      await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      const dialog = await mount();
      const seen = record(dialog);
      const start = performance.now();
      dialog.open = true;
      await vi.waitFor(() => expect(openChanges(seen)).toHaveLength(1), { timeout: 2000 });
      const reduced = Number.parseFloat(getComputedStyle(panelOf(dialog)).transitionDuration) * 1000;
      expect(reduced).toBeGreaterThan(0);
      expect(performance.now() - start).toBeLessThan(reduced + 250);
      dialog.open = false;
      await vi.waitFor(() => expect(openChanges(seen)).toHaveLength(2), { timeout: 2000 });
      expect(openChanges(seen)).toEqual([
        { open: true, source: 'none' },
        { open: false, source: 'none' },
      ]);
    } finally {
      await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    }
  });

  it('without a duration, both changes say it at once', async () => {
    const dialog = await mount();
    const style = document.createElement('style');
    dialog.shadowRoot?.append(style);
    style.textContent = '.panel, .panel[data-open] { transition-duration: 0s !important; }';
    const seen = record(dialog);
    dialog.open = true;
    await dialog.updateComplete;
    expect(openChanges(seen)).toEqual([{ open: true, source: 'none' }]);
    dialog.open = false;
    await dialog.updateComplete;
    expect(openChanges(seen)).toEqual([
      { open: true, source: 'none' },
      { open: false, source: 'none' },
    ]);
  });
});
