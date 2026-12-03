import { ChangeDetectionStrategy, Component, ErrorHandler, inject, signal, type WritableSignal } from '@angular/core';
import { form, FormField, required, submit, validate, type FieldTree } from '@angular/forms/signals';
import { injectNphDialogOverlay, NPH_DIALOG_DATA, NphDialogClose, NphDialogFooter } from '@iatec/nephos-angular/dialog';
import { NphButtonDirective } from '@iatec/nephos-angular/nph-button';
import { NphDatePickerControlDirective } from '@iatec/nephos-angular/nph-date-picker';
import { NphFieldDirective } from '@iatec/nephos-angular/nph-field';
import { NphInputControlDirective } from '@iatec/nephos-angular/nph-input';
import { NphOptionDirective } from '@iatec/nephos-angular/nph-option';
import { NphSelectControlDirective } from '@iatec/nephos-angular/nph-select';
import { injectMessages } from '../../../core/messages/messages';
import { isOrderStatus, ORDER_STATUSES, type Order, type OrderDraft } from '../order.model';
import { OrderStatusBadge } from './order-status-badge';

/** What the opener gives the dialog: the order to edit, if any, and how to save. */
export interface OrderFormDialogData {
  /** The order being edited; absent when a new one is created. */
  readonly order?: Order;
  /** True while the order is being saved. The opener reads it to keep the dialog open, and the dialog writes it. */
  readonly saving: WritableSignal<boolean>;
  /** Saves the draft and says whether it worked. The opener tells the person the result; the dialog stays open when it did not. */
  save(draft: OrderDraft): Promise<Order | undefined>;
}

/** The shortest name of a customer. */
const MIN_CUSTOMER_LENGTH = 3;

/** The total as the person typed it: a point or a comma for the cents. Anything that is not a number is `NaN`. */
function readTotal(text: string): number {
  const normalized = text.trim().replace(',', '.');
  return normalized === '' ? Number.NaN : Number(normalized);
}

/**
 * The form of an order, inside the dialog the controller opens. It validates with Signal Forms, shows each error in `nph-field` once the field
 * was touched or a save was tried, and keeps the dialog open while it saves.
 */
@Component({
  selector: 'app-order-form-dialog',
  imports: [
    FormField,
    NphButtonDirective,
    NphDatePickerControlDirective,
    NphDialogClose,
    NphDialogFooter,
    NphFieldDirective,
    NphInputControlDirective,
    NphOptionDirective,
    NphSelectControlDirective,
    OrderStatusBadge,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="form" novalidate (submit)="$event.preventDefault(); save()">
      @if (data.order; as order) {
        <p class="current">
          <span>{{ messages.orders.form.statusLabel }}</span>
          <app-order-status-badge [status]="order.status" />
        </p>
      }
      <nph-field required [label]="messages.orders.form.customer" [error]="message(orderForm.customer)">
        <nph-input [formField]="orderForm.customer" autocomplete="off" />
      </nph-field>
      <nph-field required [label]="messages.orders.form.status" [error]="message(orderForm.status)">
        <nph-select [formField]="orderForm.status" [placeholder]="messages.orders.form.statusPlaceholder">
          @for (status of statuses; track status) {
            <nph-option [attr.value]="status">{{ messages.orders.statuses[status] }}</nph-option>
          }
        </nph-select>
      </nph-field>
      <nph-field required [label]="messages.orders.form.total" [error]="message(orderForm.total)">
        <nph-input [prefixText]="messages.orders.form.totalPrefix" [formField]="orderForm.total" />
      </nph-field>
      <nph-date-picker
        [formField]="orderForm.createdAt"
        [label]="messages.orders.form.createdAt"
        [labels]="messages.datePicker"
        [error]="message(orderForm.createdAt)"
      />
    </form>
    <ng-template nphDialogFooter>
      <nph-button
        severity="secondary"
        emphasis="outline"
        [disabled]="data.saving()"
        [nphDialogClose]="undefined"
      >
        {{ messages.orders.form.cancel }}
      </nph-button>
      <nph-button [loading]="data.saving()" (click)="save()">{{ messages.orders.form.save }}</nph-button>
    </ng-template>
  `,
  styles: `
    :host {
      display: block;
    }
    .form {
      display: flex;
      flex-direction: column;
      gap: var(--nph-space-stack);
    }
    .current {
      display: flex;
      align-items: center;
      gap: var(--nph-space-inline);
      margin: 0;
      color: var(--nph-color-muted-foreground);
      font-size: var(--nph-text-body-md-font-size);
      line-height: var(--nph-text-body-md-line-height);
    }
  `,
})
export class OrderFormDialog {
  protected readonly messages = injectMessages();
  protected readonly data = inject(NPH_DIALOG_DATA) as OrderFormDialogData;
  private readonly overlay = injectNphDialogOverlay<OrderFormDialogData, Order>();
  private readonly errors = inject(ErrorHandler);
  protected readonly statuses = ORDER_STATUSES;

  /** The model has no `null`: an empty text stands for "not filled in". */
  private readonly model = signal({
    customer: this.data.order?.customer ?? '',
    status: this.data.order?.status ?? '',
    total: this.data.order ? String(this.data.order.total) : '',
    createdAt: this.data.order?.createdAt ?? '',
  });

  protected readonly orderForm = form(this.model, (path) => {
    const { form: texts } = this.messages.orders;
    required(path.customer, { message: texts.customerRequired });
    validate(path.customer, ({ value }) =>
      value().trim().length < MIN_CUSTOMER_LENGTH ? { kind: 'customerShort', message: texts.customerShort } : undefined,
    );
    required(path.status, { message: texts.statusRequired });
    validate(path.total, ({ value }) => {
      const total = readTotal(value());
      return Number.isFinite(total) && total > 0 ? undefined : { kind: 'totalInvalid', message: texts.totalInvalid };
    });
    required(path.createdAt, { message: texts.createdAtRequired });
  });

  /** The error of a field, once the person left it or tried to save: before that the form says nothing. */
  protected message(field: FieldTree<string>): string {
    const state = field();
    return state.touched() && state.invalid() ? (state.errors()[0]?.message ?? '') : '';
  }

  /** Validates, saves, and closes the dialog with the saved order. A failed save keeps it open. */
  protected async save(): Promise<void> {
    if (this.data.saving()) {
      return;
    }
    await submit(this.orderForm, async () => {
      const { customer, status, total, createdAt } = this.model();
      if (!isOrderStatus(status)) {
        return;
      }
      this.data.saving.set(true);
      let saved: Order | undefined;
      try {
        saved = await this.data.save({ customer: customer.trim(), status, total: readTotal(total), createdAt });
      } catch (error) {
        /* The opener tells the person the result and answers `undefined` when it failed; a rejection is its mistake, and the dialog stays open. */
        this.errors.handleError(error);
      } finally {
        this.data.saving.set(false);
      }
      if (saved) {
        await this.overlay.dismiss(saved, 'saved');
      }
    });
  }
}
