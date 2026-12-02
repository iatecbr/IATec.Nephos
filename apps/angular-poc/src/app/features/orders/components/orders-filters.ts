import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { NphDatePickerControlDirective } from '@iatec/nephos-angular/nph-date-picker';
import { NphInputControlDirective } from '@iatec/nephos-angular/nph-input';
import { NphOptionDirective } from '@iatec/nephos-angular/nph-option';
import { NphSelectControlDirective } from '@iatec/nephos-angular/nph-select';
import { injectMessages } from '../../../core/messages/messages';
import type { OrderFilter } from '../order-filter.model';
import { ORDER_STATUSES } from '../order.model';

/**
 * The filters of the list: the search, the state and the first day. It writes into the `filter` the page gave it; what to do with the
 * filter, such as going back to the first page, is the page's.
 */
@Component({
  selector: 'app-orders-filters',
  imports: [FormField, NphDatePickerControlDirective, NphInputControlDirective, NphOptionDirective, NphSelectControlDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="filters" role="search" [attr.aria-label]="messages.orders.filters.label">
      <nph-input
        class="search"
        type="search"
        iconStart="magnifying-glass"
        [formField]="filters.search"
        [label]="messages.orders.filters.search"
        [placeholder]="messages.orders.filters.searchPlaceholder"
      />
      <nph-select [formField]="filters.status" [label]="messages.orders.filters.status">
        <nph-option value="all">{{ messages.orders.filters.statusAll }}</nph-option>
        @for (status of statuses; track status) {
          <nph-option [attr.value]="status">{{ messages.orders.statuses[status] }}</nph-option>
        }
      </nph-select>
      <nph-date-picker [formField]="filters.from" [label]="messages.orders.filters.from" [labels]="messages.datePicker" />
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .filters {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: var(--nph-space-stack);
    }
    .search {
      flex: 1 1 16rem;
    }
  `,
})
export class OrdersFilters {
  readonly filter = model.required<OrderFilter>();
  protected readonly messages = injectMessages();
  protected readonly statuses = ORDER_STATUSES;
  protected readonly filters = form(this.filter);
}
