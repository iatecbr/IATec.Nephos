import { Directive, ElementRef, inject, input, TemplateRef, ViewContainerRef, type OnDestroy, type OnInit } from '@angular/core';
import { NphDialogOverlay } from './dialog-overlay';

/** The overlay of the dialog the content is in. It throws outside a dialog opened by `NphDialogController`. */
export function injectNphDialogOverlay<Data = unknown, Result = unknown>(): NphDialogOverlay<Data, Result> {
  const overlay = inject(NphDialogOverlay, { optional: true });
  if (overlay === null) {
    throw new Error('[@iatec/nephos-angular] injectNphDialogOverlay() was called outside a dialog opened by NphDialogController.');
  }
  return overlay as NphDialogOverlay<Data, Result>;
}

/**
 * The footer of the dialog: `<ng-template nphDialogFooter><nph-button>Save</nph-button></ng-template>`. The `footer` slot takes only direct
 * children of the dialog, so the template is rendered there with a portal, and each root element gets `slot="footer"`. Write the
 * secondary action first and the primary one last. It belongs to the content of a dialog opened by `NphDialogController`.
 */
@Directive({ selector: 'ng-template[nphDialogFooter]' })
export class NphDialogFooter implements OnInit, OnDestroy {
  private readonly template = inject<TemplateRef<unknown>>(TemplateRef);
  private readonly container = inject(ViewContainerRef);
  private readonly overlay = injectNphDialogOverlay();

  ngOnInit(): void {
    this.overlay.attachFooter(this.template, this.container);
  }

  ngOnDestroy(): void {
    this.overlay.detachFooter(this.template);
  }
}

/** Closes the dialog the element is in, with the value as `data`: `<nph-button [nphDialogClose]="form.value">`. The role is `close`. */
@Directive({ selector: '[nphDialogClose]', host: { '(click)': 'close()' } })
export class NphDialogClose {
  /** The `data` of the dismissal. */
  readonly nphDialogClose = input<unknown>();
  private readonly overlay = injectNphDialogOverlay();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Called by Angular on the click of the host. */
  close(): void {
    if (this.host.hasAttribute('disabled') || this.host.getAttribute('aria-disabled') === 'true') return;
    void this.overlay.dismiss(this.nphDialogClose(), 'close');
  }
}
