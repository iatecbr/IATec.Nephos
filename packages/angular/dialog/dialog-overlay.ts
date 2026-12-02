import { DomPortalOutlet, TemplatePortal } from '@angular/cdk/portal';
import {
  createComponent,
  signal,
  type ApplicationRef,
  type ComponentRef,
  type EmbeddedViewRef,
  type EnvironmentInjector,
  Injector,
  isDevMode,
  type Signal,
  type StaticProvider,
  type TemplateRef,
  type ViewContainerRef,
} from '@angular/core';
import { Observable } from 'rxjs';
import type { NphDialog, NphDialogCloseDetail } from '@iatec/nephos/nph-dialog';
import { NPH_DIALOG_DATA, type NphDialogCanDismiss, type NphDialogOptions } from './dialog-options';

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
  readonly appRef: ApplicationRef;
  readonly environment: EnvironmentInjector;
  opened(overlay: NphDialogOverlay): void;
  closed(overlay: NphDialogOverlay): void;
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
 * One dialog, in the format of the modal of Ionic with the complements of the dialog of Material. The controller creates it; an
 * application does not build one. It is given to the content through `injectNphDialogOverlay()`.
 */
export class NphDialogOverlay<Data = unknown, Result = unknown> {
  /** The `id` of the options, or one the controller made. */
  readonly id: string;
  /** The `nph-dialog` of this overlay. */
  readonly element: NphDialog;
  /** The `data` of the options. */
  readonly data: Data | undefined;
  private readonly _state = signal<NphDialogState>('created');
  /** Where the dialog is in its life. */
  readonly state: Signal<NphDialogState> = this._state.asReadonly();

  private result: NphDialogDismissed<Result> = {};
  private readonly will: Promise<NphDialogDismissed<Result>>;
  private resolveWill!: (result: NphDialogDismissed<Result>) => void;
  private readonly did: Promise<NphDialogDismissed<Result>>;
  private resolveDid!: (result: NphDialogDismissed<Result>) => void;
  private presenting: Promise<void> | undefined;
  private asking = false;
  private component: ComponentRef<unknown> | undefined;
  private view: EmbeddedViewRef<unknown> | undefined;
  private outlet: DomPortalOutlet | undefined;
  private readonly footers = new Map<TemplateRef<unknown>, TemplatePortal>();

  /** @internal */
  constructor(
    id: string,
    element: NphDialog,
    private readonly options: NphDialogOptions<Data, Result>,
    private readonly canDismiss: NphDialogCanDismiss | undefined,
    private readonly runtime: NphDialogRuntime,
    private readonly parent: Injector,
  ) {
    this.id = id;
    this.element = element;
    this.data = options.data;
    this.will = new Promise((resolve) => (this.resolveWill = resolve));
    this.did = new Promise((resolve) => (this.resolveDid = resolve));
    element.addEventListener('nph-close', this.onClose);
  }

  /**
   * Opens the dialog once its content is rendered, so the focus rule of the component finds the fields. Resolves when the dialog is open.
   * A `componentProps` that is not an `input()` rejects in development.
   */
  present(): Promise<void> {
    if (this._state() !== 'created') return this.presenting ?? Promise.resolve();
    this._state.set('presenting');
    if (this.runtime.hasOpen() && isDevMode()) {
      /* The component warns too, but only in a bundler that sets `import.meta.env`; an Angular build does not. */
      console.warn('[@iatec/nephos-angular] a dialog was presented over another one: finish or close the first one (fichas/nph-dialog.md).');
    }
    this.runtime.opened(this as unknown as NphDialogOverlay);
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
    if (this._state() === 'presenting') await this.presenting?.catch(() => undefined);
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

  /** The `data` of the dismissal, as the dialog of Material gives it, when the dialog is gone. It completes after one value. */
  afterClosed(): Observable<Result | undefined> {
    return new Observable((subscriber) => {
      void this.did.then(({ data }) => {
        subscriber.next(data);
        subscriber.complete();
      });
    });
  }

  /**
   * Shows the template as the footer, in the `footer` slot. The slot takes only direct children of the dialog, so the template is
   * rendered with a portal and its root elements become children of the dialog. Used by `nphDialogFooter`.
   * @internal
   */
  attachFooter(template: TemplateRef<unknown>, viewContainer: ViewContainerRef): void {
    if (this.outlet === undefined || this.footers.has(template)) return;
    const portal = new TemplatePortal(template, viewContainer);
    const view = this.outlet.attachTemplatePortal(portal);
    view.detectChanges();
    for (const node of view.rootNodes as Node[]) {
      if (node instanceof Element && !node.hasAttribute('slot')) node.setAttribute('slot', 'footer');
    }
    this.footers.set(template, portal);
  }

  /** @internal */
  detachFooter(template: TemplateRef<unknown>): void {
    const portal = this.footers.get(template);
    if (portal === undefined) return;
    this.footers.delete(template);
    if (portal.isAttached) portal.detach();
  }

  /** Closes at once, with no exit: the injector that the dialog depends on was destroyed. @internal */
  destroyNow(): void {
    if (this._state() === 'dismissed') return;
    this.resolveWill(this.result);
    this.teardown();
    this.finishDismiss({ ...this.result, role: this.result.role ?? 'destroyed' });
  }

  private async open(): Promise<void> {
    const element = this.element;
    document.body.append(element);
    const injector = this.contentInjector();
    this.outlet = new DomPortalOutlet(element, this.runtime.appRef, injector);
    const { component, componentProps, bindings, template } = this.options;
    if (component !== undefined) {
      const ref = createComponent(component, {
        environmentInjector: this.runtime.environment,
        elementInjector: injector,
        ...(bindings !== undefined && bindings.length > 0 && { bindings: [...bindings] }),
      });
      this.component = ref;
      for (const [name, value] of Object.entries(componentProps ?? {})) {
        try {
          ref.setInput(name, value);
        } catch (error) {
          throw new Error(
            `[@iatec/nephos-angular] componentProps.${name} is not an input() of ${component.name}. Declare it with input() or use bindings.`,
            { cause: error },
          );
        }
      }
      this.runtime.appRef.attachView(ref.hostView);
      element.append(ref.location.nativeElement as Node);
      ref.changeDetectorRef.detectChanges();
    } else if (template !== undefined) {
      const view = template.createEmbeddedView({ $implicit: this.data, dialog: this } satisfies object, injector);
      this.view = view;
      this.runtime.appRef.attachView(view);
      view.detectChanges();
      for (const node of view.rootNodes as Node[]) element.append(node);
    }
    await element.updateComplete;
    if (this._state() !== 'presenting') return;
    element.open = true;
    this._state.set('presented');
  }

  /** What the content injects: the overlay and the data. */
  private contentInjector(): Injector {
    const providers: StaticProvider[] = [
      { provide: NphDialogOverlay, useValue: this },
      { provide: NPH_DIALOG_DATA, useValue: this.data },
    ];
    return Injector.create({ parent: this.parent, providers });
  }

  private readonly onClose = (event: Event): void => {
    if (event.target !== this.element || this._state() !== 'presented') return;
    const source = (event as CustomEvent<NphDialogCloseDetail>).detail.source;
    const rule = this.canDismiss;
    if (rule === undefined || rule === true) {
      /* The dialog closes itself after the listeners ran, unless one prevented the event. */
      queueMicrotask(() => {
        if (!event.defaultPrevented && this._state() === 'presented') void this.close(undefined, source);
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
      .then((allowed) => (allowed && this._state() === 'presented' ? this.close(undefined, source) : undefined))
      .catch((error: unknown) => this.runtime.error(error))
      .finally(() => (this.asking = false));
  };

  private async close(data: Result | undefined, role: NphDialogRole | undefined): Promise<boolean> {
    if (this._state() !== 'presented') return false;
    this._state.set('dismissing');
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
    this.footers.clear();
    this.outlet?.dispose();
    this.outlet = undefined;
    this.component?.destroy();
    this.component = undefined;
    if (this.view !== undefined) {
      this.runtime.appRef.detachView(this.view);
      this.view.destroy();
      this.view = undefined;
    }
    this.element.remove();
  }

  private finishDismiss(result: NphDialogDismissed<Result>): void {
    this._state.set('dismissed');
    this.runtime.closed(this as unknown as NphDialogOverlay);
    this.resolveWill(result);
    this.resolveDid(result);
  }
}
