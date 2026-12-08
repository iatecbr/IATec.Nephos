import { h, type VNodeChild } from 'vue';
import type { NphDialog, NphDialogCloseDetail } from '@iatec/nephos/nph-dialog';
import type { NphDialogCanDismiss, NphDialogOptions } from './dialog-options.js';

/** Why a dialog left: the `source` of `nph-close` (`escape`, `close-button`, `backdrop`), or what the application gave `dismiss`. */
export type NphDialogRole = 'escape' | 'close-button' | 'backdrop' | (string & {});

/** What `onWillDismiss` and `onDidDismiss` resolve to. */
export interface NphDialogDismissed<Result = unknown> {
  readonly data?: Result;
  readonly role?: NphDialogRole;
}

/** `created` until `present`, `presenting` while the content is rendered, `presented` while open, `dismissing` during the exit. */
export type NphDialogState = 'created' | 'presenting' | 'presented' | 'dismissing' | 'dismissed';

/** What the controller gives the overlay. Not part of the API. */
export interface NphDialogRuntime {
  /** Whether an `<NphOverlayHost>` is mounted: it renders the content, so a dialog cannot open without one. */
  hasHost(): boolean;
  opened(overlay: NphDialogOverlay<never, never>): void;
  closed(overlay: NphDialogOverlay<never, never>): void;
  hasOpen(): boolean;
  error(error: unknown): void;
}

/** The milliseconds a duration token holds: `200ms` or `0.2s`; anything else is no time. */
export function readDuration(text: string): number {
  const value = text.trim();
  const number = Number.parseFloat(value);
  if (!Number.isFinite(number)) return 0;
  return value.endsWith('ms') ? number : value.endsWith('s') ? number * 1000 : 0;
}

/** The time the exit takes, from the public tokens, with reduced motion as the component reads it. */
function exitDuration(element: Element): number {
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return readDuration(getComputedStyle(element).getPropertyValue(reduced ? '--nph-motion-reduced-duration' : '--nph-motion-exit-duration'));
}

const wait = (milliseconds: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, milliseconds));

/**
 * One dialog, in the format of the modal of Ionic. The controller creates it; an application does not build one. The content is given
 * to Vue by `<NphOverlayHost>`, which teleports it into `element`; the content reaches the overlay with `useNphDialogOverlay()`.
 */
export class NphDialogOverlay<Data = unknown, Result = unknown> {
  /** The `id` of the options, or one the controller made. */
  readonly id: string;
  /** The `nph-dialog` of this overlay. */
  readonly element: NphDialog;
  /** The `data` of the options. */
  readonly data: Data | undefined;
  private current: NphDialogState = 'created';
  private result: NphDialogDismissed<Result> = {};
  private readonly will: Promise<NphDialogDismissed<Result>>;
  private resolveWill!: (result: NphDialogDismissed<Result>) => void;
  private readonly did: Promise<NphDialogDismissed<Result>>;
  private resolveDid!: (result: NphDialogDismissed<Result>) => void;
  private presenting: Promise<void> | undefined;
  private asking = false;
  private rendered!: () => void;
  private readonly renderedPromise: Promise<void> = new Promise((resolve) => (this.rendered = resolve));
  private readonly listeners = new Set<() => void>();

  /** @internal */
  constructor(
    id: string,
    element: NphDialog,
    private readonly options: NphDialogOptions<Data, Result>,
    private readonly canDismiss: NphDialogCanDismiss | undefined,
    private readonly runtime: NphDialogRuntime,
  ) {
    this.id = id;
    this.element = element;
    this.data = options.data;
    this.will = new Promise((resolve) => (this.resolveWill = resolve));
    this.did = new Promise((resolve) => (this.resolveDid = resolve));
    element.addEventListener('nph-close', this.onClose);
  }

  /** Where the dialog is in its life. */
  get state(): NphDialogState {
    return this.current;
  }

  /** @internal Called by the host on each commit of the content, and by the composable that follows the state. */
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /** @internal */
  renderContent(): VNodeChild {
    const { component, props, render } = this.options;
    if (component !== undefined) return h(component, props ?? {});
    return render?.(this as unknown as NphDialogOverlay<Data, Result>);
  }

  /** @internal The host calls it when the teleport of the content has been mounted. */
  contentCommitted(): void {
    this.rendered();
  }

  /**
   * Opens the dialog once its content is rendered, so the focus rule of the component finds the fields. Resolves when the dialog is open.
   */
  present(): Promise<void> {
    if (this.current !== 'created') return this.presenting ?? Promise.resolve();
    if (!this.runtime.hasHost()) {
      return Promise.reject(
        new Error('[@iatec/nephos-vue] a dialog needs <NphOverlayHost />, which renders its content. Put it once, near the root of the application, inside the app that uses createNephos.'),
      );
    }
    this.setState('presenting');
    if (this.runtime.hasOpen()) {
      console.warn('[@iatec/nephos-vue] a dialog was presented over another one: finish or close the first one (fichas/nph-dialog.md).');
    }
    this.runtime.opened(this as never);
    this.presenting = this.open().catch((error: unknown) => {
      this.teardown();
      this.finishDismiss({ role: 'error' });
      throw error;
    });
    return this.presenting;
  }

  /**
   * Closes the dialog with the exit of the component and resolves `true` when the element has left the page. It never asks `canDismiss`:
   * it is the application that decides. It resolves `false` when the dialog is not open.
   */
  async dismiss(data?: Result, role?: NphDialogRole): Promise<boolean> {
    if (this.current === 'presenting') await this.presenting?.catch(() => undefined);
    return this.close(data, role);
  }

  /** Resolves when the dialog begins to close, with the data and the role. The exit has not run yet. */
  onWillDismiss(): Promise<NphDialogDismissed<Result>> {
    return this.will;
  }

  /** Resolves when the dialog is closed and gone from the page. */
  onDidDismiss(): Promise<NphDialogDismissed<Result>> {
    return this.did;
  }

  /** Closes at once, with no exit: the application that holds the dialog was unmounted. @internal */
  destroyNow(): void {
    if (this.current === 'dismissed') return;
    this.resolveWill(this.result);
    this.teardown();
    this.finishDismiss({ ...this.result, role: this.result.role ?? 'destroyed' });
  }

  private setState(state: NphDialogState): void {
    this.current = state;
    for (const listener of [...this.listeners]) listener();
  }

  private async open(): Promise<void> {
    const element = this.element;
    document.body.append(element);
    /* The host renders the content into the element; the dialog opens only when it is there. */
    await this.renderedPromise;
    await element.updateComplete;
    if (this.current !== 'presenting') return;
    element.open = true;
    this.setState('presented');
  }

  private readonly onClose = (event: Event): void => {
    if (event.target !== this.element || this.current !== 'presented') return;
    const source = (event as CustomEvent<NphDialogCloseDetail>).detail.source;
    const rule = this.canDismiss;
    if (rule === undefined || rule === true) {
      /* The dialog closes itself after the listeners ran, unless one prevented the event. */
      queueMicrotask(() => {
        if (!event.defaultPrevented && this.current === 'presented') void this.close(undefined, source);
      });
      return;
    }
    /* The browser may refuse to hold a repeated Esc with no new activation by the person: then the event is not cancelable and the dialog closes. */
    if (!event.cancelable) {
      void this.close(undefined, source);
      return;
    }
    event.preventDefault();
    if (this.asking) return;
    this.asking = true;
    new Promise<boolean>((resolve) => resolve(typeof rule === 'function' ? rule(source) : rule))
      .then((allowed) => (allowed && this.current === 'presented' ? this.close(undefined, source) : undefined))
      .catch((error: unknown) => this.runtime.error(error))
      .finally(() => (this.asking = false));
  };

  private async close(data: Result | undefined, role: NphDialogRole | undefined): Promise<boolean> {
    if (this.current !== 'presented') return false;
    this.setState('dismissing');
    this.result = { ...(data !== undefined && { data }), ...(role !== undefined && { role }) };
    this.resolveWill(this.result);
    this.element.open = false;
    /* The component starts the exit when it has updated; the timer of the exit is then already running, and this one ends after it. */
    await this.element.updateComplete;
    const exit = exitDuration(this.element);
    await wait(exit > 0 ? exit + 20 : 0);
    this.teardown();
    this.finishDismiss(this.result);
    return true;
  }

  private teardown(): void {
    this.element.removeEventListener('nph-close', this.onClose);
    this.element.open = false;
    this.element.remove();
  }

  private finishDismiss(result: NphDialogDismissed<Result>): void {
    this.setState('dismissed');
    this.runtime.closed(this as never);
    this.resolveWill(result);
    this.resolveDid(result);
  }
}
