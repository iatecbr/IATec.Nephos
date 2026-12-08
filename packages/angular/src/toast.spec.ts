/**
 * `withToasts` and `NphToastController` (DSA-152): the region is mounted once, the controller creates, presents, updates and dismisses
 * toasts on it, the element leaves after the exit, and the rules of `nph-notification` hold. Tokens are not loaded in a unit test, so the
 * exit duration the region reads is written here.
 */
import { ApplicationRef, ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNephos, withLabels } from '@iatec/nephos-angular';
import type { NphNotification } from '@iatec/nephos/nph-notification';
import type { NphToastRegion } from '@iatec/nephos/nph-toast-region';
import { NphToastController, withToasts, type NphToastDefaults, type NphToastOptions } from '../toast/toast';

const EXIT_MS = 120;
let tokens: HTMLStyleElement;

/*
 * The inset puts the region at its corner, the end of the page. Without it the region falls to the top-left corner, under the pointer
 * of the browser where Playwright starts it (0, 0) and where the real click of dialog.spec.ts leaves it (2, 2): a pointer on the region
 * pauses every toast, and the toast that waits for its time never closes.
 */
beforeEach(() => {
  tokens = document.createElement('style');
  tokens.textContent = `:root { --nph-toast-region-inset: 16px; --nph-toast-region-inset-compact: 8px; --nph-toast-region-exit-duration: ${EXIT_MS}ms; --nph-toast-region-enter-duration: 0ms; --nph-motion-exit-easing: linear; --nph-motion-enter-easing: linear; }`;
  document.head.append(tokens);
});

afterEach(() => {
  vi.useRealTimers();
  tokens.remove();
  for (const element of document.querySelectorAll('nph-toast-region, dialog')) element.remove();
});

const region = (): NphToastRegion | null => document.querySelector('nph-toast-region');
const toasts = (): NphNotification[] => Array.from(document.querySelectorAll('nph-toast-region > nph-notification'));

/*
 * The region is mounted after the element is loaded on demand. The first test of the file loads it cold, and on a loaded Azure agent that
 * took longer than the 1 s `vi.waitFor` waits by default (build 654666, P131). A region that never mounts still fails, after 10 s.
 */
const MOUNT_TIMEOUT_MS = 10_000;

async function setup(defaults?: NphToastDefaults, labels: { closeLabel?: string } = { closeLabel: 'Close' }) {
  TestBed.configureTestingModule({
    providers: [provideNephos(withLabels({ ...labels, toastRegionLabel: 'Notifications' }), withToasts(defaults))],
  });
  const controller = TestBed.inject(NphToastController);
  await vi.waitFor(() => expect(region()).not.toBeNull(), { timeout: MOUNT_TIMEOUT_MS });
  return controller;
}

async function show(controller: NphToastController, options: Partial<NphToastOptions> = {}) {
  const toast = await controller.create({ description: 'Saved', ...options });
  await toast.present();
  await toast.element.updateComplete;
  return toast;
}

describe('withToasts', () => {
  it('mounts one region at the start of the page, with the label of withLabels, and loads the element on demand', async () => {
    await setup();
    expect(document.body.firstElementChild).toBe(region());
    expect(region()?.label).toBe('Notifications');
    expect(document.querySelectorAll('nph-toast-region')).toHaveLength(1);
  });

  it('is shared by two controllers, and by a region the application already placed', async () => {
    await import('@iatec/nephos/nph-toast-region');
    const own = document.createElement('nph-toast-region');
    own.label = 'Own';
    document.body.append(own);
    const controller = await setup();
    const first = await show(controller, { description: 'One' });
    const second = await show(controller, { description: 'Two' });
    expect(document.querySelectorAll('nph-toast-region')).toHaveLength(1);
    expect(first.element.parentElement).toBe(own);
    expect(second.element.parentElement).toBe(own);
  });

  it('needs the label of the region while it starts, in development', () => {
    TestBed.configureTestingModule({ providers: [provideNephos(withToasts())] });
    expect(() => TestBed.inject(ApplicationRef)).toThrow(/toastRegionLabel/);
  });
});

describe('NphToastController', () => {
  it('names what is missing when withToasts is not there', async () => {
    TestBed.configureTestingModule({ providers: [provideNephos(withLabels({ toastRegionLabel: 'Notifications' }))] });
    await expect(TestBed.inject(NphToastController).create({ description: 'x' })).rejects.toThrow(/withToasts/);
  });

  it('shows a toast in the region, with plain text', async () => {
    const controller = await setup();
    const toast = await show(controller, { description: '<b>Saved</b>', heading: 'Done', severity: 'success' });
    expect(toast.element.parentElement).toBe(region());
    expect(toast.element.placement).toBe('toast');
    expect(toast.element.severity).toBe('success');
    expect(toast.element.shadowRoot?.querySelector('b')).toBeNull();
    expect(toast.element.shadowRoot?.textContent).toContain('<b>Saved</b>');
  });

  it('keeps the default of the element for an option that is left out or undefined', async () => {
    const controller = await setup();
    const toast = await show(controller, { description: 'x' });
    expect(toast.element.severity).toBe('info');
    expect(toast.element.duration).toBe(6000);
  });

  it('gives the duration and the close label of withToasts, which the options override', async () => {
    const controller = await setup({ duration: 9000, closeLabel: 'Dismiss' });
    const toast = await show(controller);
    expect(toast.element.duration).toBe(9000);
    expect(toast.element.closeLabel).toBe('Dismiss');
    const other = await show(controller, { duration: 7000, closeLabel: 'Shut' });
    expect(other.element.duration).toBe(7000);
    expect(other.element.closeLabel).toBe('Shut');
  });

  it('falls back on the closeLabel of withLabels, and says what is missing without it', async () => {
    const controller = await setup(undefined, {});
    await expect(controller.create({ description: 'x' })).rejects.toThrow(/closeLabel/);
    await expect(controller.create({ description: 'x', hideClose: true })).resolves.toBeDefined();
    await expect(controller.create({ description: 'x', severity: 'loading' })).resolves.toBeDefined();
    const labelled = TestBed.inject(NphToastController);
    expect(labelled).toBe(controller);
  });

  it('removes the element after the exit, never at once, and resolves onDidDismiss with the data and the role', async () => {
    const controller = await setup();
    const toast = await show(controller);
    const dismissed = toast.dismiss({ saved: true }, 'done');
    await Promise.resolve();
    expect(toast.element.isConnected).toBe(true);
    expect(await dismissed).toBe(true);
    expect(toast.element.isConnected).toBe(false);
    expect(await toast.onDidDismiss()).toEqual({ data: { saved: true }, role: 'done' });
    expect(await toast.dismiss()).toBe(false);
  });

  it('dismisses by id and the last one by default, and getTop is the last presented', async () => {
    const controller = await setup();
    const first = await show(controller, { id: 'first' });
    const second = await show(controller, { id: 'second' });
    expect(await controller.getTop()).toBe(second);
    expect(await controller.dismiss(undefined, 'by-id', 'first')).toBe(true);
    expect((await first.onDidDismiss()).role).toBe('by-id');
    expect(await controller.getTop()).toBe(second);
    expect(await controller.dismiss()).toBe(true);
    expect(await controller.getTop()).toBeUndefined();
    expect(await controller.dismiss()).toBe(false);
    expect(await controller.dismiss(undefined, undefined, 'missing')).toBe(false);
  });

  it('closes by the close button, with the role close-button', async () => {
    const controller = await setup();
    const toast = await show(controller);
    (toast.element.shadowRoot?.querySelector('.close') as HTMLElement).click();
    expect(await toast.onDidDismiss()).toEqual({ role: 'close-button' });
    expect(toast.element.isConnected).toBe(false);
  });

  it('closes by Escape, with the role escape', async () => {
    const controller = await setup();
    const toast = await show(controller);
    toast.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, cancelable: true }));
    expect(await toast.onDidDismiss()).toEqual({ role: 'escape' });
  });

  it('closes by time, with the role timeout, and not before', async () => {
    const controller = await setup();
    const toast = await controller.create({ description: 'x', duration: 6000 });
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    await toast.present();
    await toast.element.updateComplete;
    await vi.advanceTimersByTimeAsync(5000);
    expect(toast.element.isConnected).toBe(true);
    await vi.advanceTimersByTimeAsync(1100);
    await vi.advanceTimersByTimeAsync(EXIT_MS + 10);
    expect(await toast.onDidDismiss()).toEqual({ role: 'timeout' });
    expect(toast.element.isConnected).toBe(false);
  });

  it.each([
    ['an error', { severity: 'error' as const }],
    ['a loading toast', { severity: 'loading' as const }],
    ['a toast with an action', { action: { text: 'Undo' } }],
  ])('does not close %s by time', async (_name, options) => {
    const controller = await setup();
    const toast = await controller.create({ description: 'x', duration: 6000, ...options });
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    await toast.present();
    await toast.element.updateComplete;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(toast.element.isConnected).toBe(true);
  });

  it('runs the handler of an action and closes with the role primary or secondary', async () => {
    const controller = await setup();
    const handler = vi.fn();
    const toast = await show(controller, { action: { text: 'Undo', handler }, secondaryAction: { text: 'Later' } });
    (toast.element.shadowRoot?.querySelector('nph-button.action:not(.secondary)') as HTMLElement).click();
    expect(await toast.onDidDismiss()).toEqual({ role: 'primary' });
    expect(handler).toHaveBeenCalledOnce();
    const other = await show(controller, { action: { text: 'Undo' }, secondaryAction: { text: 'Later' } });
    (other.element.shadowRoot?.querySelector('nph-button.secondary') as HTMLElement).click();
    expect(await other.onDidDismiss()).toEqual({ role: 'secondary' });
  });

  it('keeps the toast when a handler returns false, also from a promise, and when it throws', async () => {
    const handled: unknown[] = [];
    TestBed.configureTestingModule({ providers: [{ provide: ErrorHandler, useValue: { handleError: (error: unknown) => handled.push(error) } }] });
    const controller = await setup();
    const click = (toast: NphNotification) => (toast.shadowRoot?.querySelector('nph-button.action:not(.secondary)') as HTMLElement).click();
    const kept = await show(controller, { action: { text: 'Retry', handler: () => false } });
    const later = await show(controller, { action: { text: 'Retry', handler: () => Promise.resolve(false) } });
    const thrown = await show(controller, {
      action: {
        text: 'Retry',
        handler: () => {
          throw new Error('failed');
        },
      },
    });
    for (const toast of [kept, later, thrown]) click(toast.element);
    await new Promise((resolve) => setTimeout(resolve, EXIT_MS + 50));
    expect([kept, later, thrown].map((toast) => toast.element.isConnected)).toEqual([true, true, true]);
    expect(handled).toHaveLength(1);
    expect(String(handled[0])).toContain('failed');
  });

  it('updates a loading toast in place, on the same element, and the region announces it again', async () => {
    const controller = await setup();
    const toast = await show(controller, { severity: 'loading', description: 'Exporting' });
    const live = region()?.shadowRoot?.querySelector('[data-live="polite"]') as HTMLElement;
    const element = toast.element;
    toast.update({ severity: 'success', heading: 'Done', description: 'Exported', hideClose: false });
    await element.updateComplete;
    expect(toast.element).toBe(element);
    expect(toasts()).toEqual([element]);
    expect(element.severity).toBe('success');
    await vi.waitFor(() => expect(live.textContent).toContain('Exported'));
  });

  it('shows three toasts and queues the fourth, which comes into view when one leaves', async () => {
    const controller = await setup();
    const shown = [];
    for (const description of ['1', '2', '3', '4']) shown.push(await show(controller, { description, severity: 'error' }));
    const fourth = shown[3]!.element;
    expect(fourth.hidden).toBe(true);
    expect(fourth.hasAttribute('data-nph-queued')).toBe(true);
    await shown[0]!.dismiss();
    await vi.waitFor(() => expect(fourth.hidden).toBe(false));
  });

  it('pauses with a modal dialog open: the region stays in the top layer, under its veil', async () => {
    const controller = await setup();
    const toast = await show(controller);
    const dialog = document.createElement('dialog');
    document.body.append(dialog);
    dialog.showModal();
    await vi.waitFor(() => expect(toast.element.paused).toBe(true));
    expect(region()?.shadowRoot?.querySelector('.region')?.matches(':popover-open')).toBe(true);
  });

  it('does nothing for an overlay that was never presented', async () => {
    const controller = await setup();
    const toast = await controller.create({ description: 'x' });
    expect(await toast.dismiss()).toBe(false);
    expect(toast.element.isConnected).toBe(false);
  });
});
