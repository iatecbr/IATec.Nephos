import type {
  NphNotification,
  NphNotificationCloseDetail,
  NphNotificationEmphasis,
  NphNotificationLayout,
  NphNotificationSeverity,
} from '@iatec/nephos/nph-notification';

/** An action of a toast: the text, already localized, and what to do. A handler that returns `false` keeps the toast. */
export interface NphToastAction {
  readonly text: string;
  readonly handler?: () => unknown;
}

/** The options of a toast, with the names of the options of `nph-notification`. The text is plain text, never HTML. */
export interface NphToastOptions {
  /** What happened and what to do. Required. */
  readonly description: string;
  readonly heading?: string;
  /** The consumer picks the severity, never a color. */
  readonly severity?: NphNotificationSeverity;
  readonly emphasis?: NphNotificationEmphasis;
  readonly layout?: NphNotificationLayout;
  /** The main action. A toast with an action never closes by itself. */
  readonly action?: NphToastAction;
  /** Only with `action`. */
  readonly secondaryAction?: NphToastAction;
  /** Milliseconds before the toast closes by itself: `0`, or at least 6000. */
  readonly duration?: number;
  readonly timeBar?: boolean;
  readonly hideClose?: boolean;
  /** The accessible name of the close button. It defaults to the one of `withToasts` and then of `withLabels`. */
  readonly closeLabel?: string;
  /** Names the toast for `NphToastController.dismiss`. */
  readonly id?: string;
}

/** What `update` takes: any option but the `id`. */
export type NphToastUpdate = Partial<Omit<NphToastOptions, 'id'>>;

/** Why a toast left: `primary` or `secondary` from `nph-action`, `close-button`, `timeout` or `escape` from `nph-close`, or what `dismiss` was given. */
export type NphToastRole = 'primary' | 'secondary' | 'close-button' | 'timeout' | 'escape' | (string & {});

/** What `onDidDismiss` resolves to. */
export interface NphToastDismissed<Data = unknown> {
  readonly data?: Data;
  readonly role?: NphToastRole;
}

/** What the controller gives the overlay. Not part of the API. */
export interface NphToastHost {
  region(): Promise<Element>;
  presented(overlay: NphToastOverlay): void;
  gone(overlay: NphToastOverlay): void;
  error(error: unknown): void;
}

type State = 'created' | 'presented' | 'dismissing' | 'dismissed';

/** Writes the options that were given. A key left out, or `undefined`, writes nothing: the element keeps its default. */
function apply(element: NphNotification, options: NphToastUpdate): void {
  if (options.description !== undefined) element.description = options.description;
  if (options.heading !== undefined) element.heading = options.heading;
  if (options.severity !== undefined) element.severity = options.severity;
  if (options.emphasis !== undefined) element.emphasis = options.emphasis;
  if (options.layout !== undefined) element.layout = options.layout;
  if (options.action !== undefined) element.action = options.action.text;
  if (options.secondaryAction !== undefined) element.secondaryAction = options.secondaryAction.text;
  if (options.duration !== undefined) element.duration = options.duration;
  if (options.timeBar !== undefined) element.timeBar = options.timeBar;
  if (options.hideClose !== undefined) element.hideClose = options.hideClose;
  if (options.closeLabel !== undefined) element.closeLabel = options.closeLabel;
}

const wait = (milliseconds: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, milliseconds));

/**
 * One toast, in the format of the overlays of Ionic: `present`, `dismiss`, `update` and `onDidDismiss`. The controller creates it
 * with `create`; an application does not build one.
 */
export class NphToastOverlay<Data = unknown> {
  /** The `id` of the options, or one the controller made. */
  readonly id: string;
  /** The `nph-notification` of this toast. */
  readonly element: NphNotification;
  private options: NphToastOptions;
  private state: State = 'created';
  private result: NphToastDismissed = {};
  private readonly done: Promise<NphToastDismissed<Data>>;
  private finish!: (result: NphToastDismissed<Data>) => void;

  /** @internal */
  constructor(
    id: string,
    element: NphNotification,
    options: NphToastOptions,
    private readonly host: NphToastHost,
  ) {
    this.id = id;
    this.element = element;
    this.options = options;
    this.done = new Promise((resolve) => (this.finish = resolve));
    element.addEventListener('nph-action', this.onAction);
    element.addEventListener('nph-close', this.onClose);
  }

  /** Adds the toast to the region. It resolves when the toast is in the page; the region decides when it comes into view. */
  async present(): Promise<void> {
    if (this.state !== 'created') return;
    this.state = 'presented';
    this.host.presented(this as NphToastOverlay<unknown> as never);
    const region = await this.host.region();
    if (this.state === 'presented') region.append(this.element);
  }

  /**
   * Closes the toast with the exit of the region and resolves `true` when the element has left the page. It resolves `false` for a
   * toast that is not in the page, or that is already leaving.
   */
  async dismiss(data?: Data, role?: NphToastRole): Promise<boolean> {
    if (this.state !== 'presented') return false;
    this.state = 'dismissing';
    this.result = { ...(data !== undefined && { data }), ...(role !== undefined && { role }) };
    /* The region listens to `nph-close` on its toasts and runs the exit; the toast closed by hand has no other way to ask for it. */
    this.element.dispatchEvent(
      new CustomEvent<NphNotificationCloseDetail>('nph-close', { detail: { source: 'close-button' }, bubbles: true, composed: true }),
    );
    await this.leave();
    return true;
  }

  /** Changes the toast in place, on the same element: a loading toast that turns into success or error. The region announces it again. */
  update(options: NphToastUpdate): void {
    if (this.state === 'dismissing' || this.state === 'dismissed') return;
    this.options = { ...this.options, ...Object.fromEntries(Object.entries(options).filter(([, value]) => value !== undefined)) };
    apply(this.element, options);
  }

  /** Resolves when the toast has left the page, with the data and the role it left with. */
  onDidDismiss(): Promise<NphToastDismissed<Data>> {
    return this.done;
  }

  private readonly onAction = (event: Event): void => {
    if (event.target !== this.element || this.state !== 'presented') return;
    const role = (event as CustomEvent<{ action: 'primary' | 'secondary' }>).detail.action;
    const action = role === 'primary' ? this.options.action : this.options.secondaryAction;
    void this.run(role, action);
  };

  private async run(role: 'primary' | 'secondary', action: NphToastAction | undefined): Promise<void> {
    let keep = false;
    try {
      keep = (await action?.handler?.()) === false;
    } catch (error) {
      /* A handler that failed did not do what the person asked: the toast stays. */
      keep = true;
      this.host.error(error);
    }
    if (!keep) await this.dismiss(undefined, role);
  }

  private readonly onClose = (event: Event): void => {
    if (event.target !== this.element || this.state !== 'presented') return;
    /* The element hides itself, and the region starts the exit, after the listeners ran and unless one prevented the event. */
    queueMicrotask(() => {
      if (event.defaultPrevented || this.state !== 'presented') return;
      this.state = 'dismissing';
      this.result = { role: (event as CustomEvent<NphNotificationCloseDetail>).detail.source };
      void this.leave();
    });
  };

  /** Waits for the exit the region runs, then takes the element out of the page. */
  private async leave(): Promise<void> {
    /* The region marks the exit in the same turn of the microtasks; the next task reads its duration. */
    await wait(0);
    const exit = Number.parseFloat(getComputedStyle(this.element).animationDuration) * 1000;
    if (exit > 0) await wait(exit);
    this.element.removeEventListener('nph-action', this.onAction);
    this.element.removeEventListener('nph-close', this.onClose);
    this.element.remove();
    this.state = 'dismissed';
    this.host.gone(this as never);
    this.finish(this.result as NphToastDismissed<Data>);
  }
}
