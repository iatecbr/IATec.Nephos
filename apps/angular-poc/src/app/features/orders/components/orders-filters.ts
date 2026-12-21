import { formatDate } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, LOCALE_ID, linkedSignal, model } from '@angular/core';
import { NphDatePickerComponent } from '@iatec/nephos-angular/nph-date-picker';
import { NphFilterBarComponent } from '@iatec/nephos-angular/nph-filter-bar';
import { NphRadioComponent } from '@iatec/nephos-angular/nph-radio';
import type { NphFilterBarFilter } from '@iatec/nephos/nph-filter-bar';
import { fillMessage, injectMessages } from '../../../core/messages/messages';
import { valueOfEvent } from '../../../shared/forms/event-target';
import type { OrderFilter } from '../order-filter.model';
import { isOrderStatus, ORDER_STATUSES } from '../order.model';

/**
 * The filters of the list, the block `nph-filter-bar`: the search applies while the person types, and the state and the first day wait in the
 * panel until Apply. Each applied filter is a chip the person can remove. It writes into the `filter` the page gave it; what to do with the
 * filter, such as going back to the first page, is the page's.
 */
@Component({
  selector: 'app-orders-filters',
  imports: [NphDatePickerComponent, NphFilterBarComponent, NphRadioComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-filter-bar
      [label]="texts.label"
      [searchLabel]="texts.search"
      [placeholder]="texts.searchPlaceholder"
      [value]="filter().search"
      [filterLabel]="texts.filter"
      [count]="count()"
      [filters]="chips()"
      [panelTitle]="texts.panelTitle"
      [panelDescription]="texts.panelDescription"
      [closeLabel]="texts.close"
      [clearLabel]="texts.clear"
      [cancelLabel]="texts.cancel"
      [applyLabel]="texts.apply"
      [appliedLabel]="texts.applied"
      [removeLabel]="texts.remove"
      [removedText]="texts.removed"
      [clearedText]="texts.cleared"
      [resultText]="resultText()"
      (input)="search($event)"
      (nphFilterOpenChange)="$event.detail.open && discard()"
      (nphFilterApply)="apply()"
      (nphFilterCancel)="discard()"
      (nphFilterRemove)="remove($event.detail.key)"
      (nphFilterClear)="clear()"
    >
      <fieldset slot="filters" class="group">
        <legend class="legend">{{ texts.status }}</legend>
        <nph-radio name="orders-filter-status" value="all" [text]="texts.statusAll" [checked]="pendingStatus() === 'all'" (change)="pendingStatus.set('all')" />
        @for (status of statuses; track status) {
          <nph-radio
            name="orders-filter-status"
            [attr.value]="status"
            [text]="messages.orders.statuses[status]"
            [checked]="pendingStatus() === status"
            (change)="setStatus(status)"
          />
        }
      </fieldset>
      <fieldset slot="filters" class="group">
        <legend class="legend">{{ texts.from }}</legend>
        <nph-date-picker [label]="texts.from" [labels]="messages.datePicker" [value]="pendingFrom()" (change)="pendingFrom.set(valueOf($event))" />
      </fieldset>
    </nph-filter-bar>
  `,
  styles: `
    :host {
      display: block;
    }
    .group {
      display: flex;
      flex-direction: column;
      gap: var(--nph-space-stack-snug);
      min-inline-size: 0;
      margin: 0;
      padding: 0;
      border: 0;
    }
    .legend {
      margin-block-end: var(--nph-space-stack-tight);
      padding: 0;
      font-family: var(--nph-text-label-md-strong-font-family);
      font-size: var(--nph-text-label-md-strong-font-size);
      font-weight: var(--nph-text-label-md-strong-font-weight);
      line-height: var(--nph-text-label-md-strong-line-height);
      color: var(--nph-color-foreground);
    }
  `,
})
export class OrdersFilters {
  readonly filter = model.required<OrderFilter>();
  /** How many orders the filter finds: the filter bar says it to the screen reader. */
  readonly total = input.required<number>();
  protected readonly messages = injectMessages();
  protected readonly texts = this.messages.orders.filters;
  protected readonly statuses = ORDER_STATUSES;
  private readonly locale = inject(LOCALE_ID);
  /** What the panel shows before Apply: a copy of the applied filter, put back on Cancel and when the panel opens. */
  protected readonly pendingStatus = linkedSignal(() => this.filter().status);
  protected readonly pendingFrom = linkedSignal(() => this.filter().from);
  protected readonly count = computed(() => (this.filter().status === 'all' ? 0 : 1) + (this.filter().from === '' ? 0 : 1));
  protected readonly chips = computed<NphFilterBarFilter[]>(() => {
    const { status, from } = this.filter();
    const list: NphFilterBarFilter[] = [];
    if (status !== 'all') {
      list.push({ key: 'status', text: fillMessage(this.texts.chip, { field: this.texts.status, value: this.messages.orders.statuses[status] }) });
    }
    if (from !== '') {
      list.push({ key: 'from', text: fillMessage(this.texts.chip, { field: this.texts.from, value: formatDate(from, 'dd/MM/yyyy', this.locale) }) });
    }
    return list;
  });
  protected readonly resultText = computed(() =>
    this.total() === 0 ? this.texts.noResult : fillMessage(this.texts.result, { count: String(this.total()) }),
  );
  protected readonly valueOf = valueOfEvent;
  protected setStatus(status: string): void {
    this.pendingStatus.set(isOrderStatus(status) ? status : 'all');
  }
  /** The search applies as the person types: the filter bar re-fires the native `input` of its field on its host. */
  protected search(event: Event): void {
    /* The host, not the target: a control in the panel fires `input` too, and it bubbles up to the filter bar. */
    const value = valueOfEvent(event, 'currentTarget');
    if (value !== this.filter().search) {
      this.filter.update((current) => ({ ...current, search: value }));
    }
  }
  protected discard(): void {
    this.pendingStatus.set(this.filter().status);
    this.pendingFrom.set(this.filter().from);
  }
  protected apply(): void {
    this.filter.update((current) => ({ ...current, status: this.pendingStatus(), from: this.pendingFrom() }));
  }
  protected remove(key: string): void {
    this.filter.update((current) => (key === 'status' ? { ...current, status: 'all' } : { ...current, from: '' }));
    this.discard();
  }
  protected clear(): void {
    this.filter.update((current) => ({ ...current, status: 'all', from: '' }));
    this.discard();
  }
}
