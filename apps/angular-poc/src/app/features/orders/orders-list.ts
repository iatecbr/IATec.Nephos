import { ChangeDetectionStrategy, Component, computed, ErrorHandler, inject, signal, viewChild } from '@angular/core';
import { NphDialogController } from '@iatec/nephos-angular/dialog';
import { NphToastController } from '@iatec/nephos-angular/toast';
import { fillMessage, injectMessages } from '../../core/messages/messages';
import { ErrorState } from '../../shared/components/error-state';
import { PageHeader } from '../../shared/components/page-header';
import { OrderFormDialog, type OrderFormDialogData } from './components/order-form-dialog';
import { OrdersFilters } from './components/orders-filters';
import { OrdersTable, type OrdersPaging } from './components/orders-table';
import { EMPTY_ORDER_FILTER, hasActiveFilter } from './order-filter.model';
import type { Order, OrderDraft } from './order.model';
import { ORDERS_PAGE_SIZES, OrdersData } from './orders-data';

/**
 * The orders: a list with filters, sorting, selection and paging, a dialog to create and edit, and a confirmation to move the selected
 * orders to the trash. Each result is a toast. The data is the page's own `OrdersData`.
 */
@Component({
  selector: 'app-orders-list',
  imports: [ErrorState, OrdersFilters, OrdersTable, PageHeader],
  providers: [OrdersData],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [heading]="messages.navigation.orders" [description]="messages.pages.ordersDescription" />
    <app-orders-filters [filter]="data.filter()" (filterChange)="data.setFilter($event)" />
    @if (data.list.error()) {
      <app-error-state
        [heading]="messages.states.errorHeading"
        [description]="messages.states.errorDescription"
        [retryText]="messages.states.retry"
        (retry)="data.list.reload()"
      />
    } @else {
      <app-orders-table
        [attr.aria-busy]="data.refreshing()"
        [rows]="rows()"
        [total]="total()"
        [paging]="paging()"
        [pageSizes]="pageSizes"
        [sort]="data.sort()"
        [selected]="data.selected()"
        [loading]="data.refreshing()"
        [filtered]="filtered()"
        [trashing]="trashing()"
        (create)="openForm()"
        (edit)="editOrder($event)"
        (trash)="trashSelected()"
        (sortChange)="data.setSort($event)"
        (pagingChange)="changePaging($event)"
        (selectionChange)="data.selected.set($event)"
        (filterClear)="clearFilters()"
      />
    }
  `,
  styles: `
    :host {
      display: block;
    }
    app-page-header {
      margin-block-end: var(--nph-space-section);
    }
    app-orders-filters {
      margin-block-end: var(--nph-space-stack);
    }
  `,
})
export class OrdersList {
  protected readonly messages = injectMessages();
  protected readonly data = inject(OrdersData, { self: true });
  private readonly dialogs = inject(NphDialogController);
  private readonly toasts = inject(NphToastController);
  private readonly errors = inject(ErrorHandler);
  private readonly table = viewChild(OrdersTable);
  protected readonly pageSizes = ORDERS_PAGE_SIZES;
  protected readonly trashing = signal(false);
  protected readonly rows = computed(() => this.data.current()?.rows ?? []);
  protected readonly total = computed(() => this.data.current()?.total ?? 0);
  protected readonly paging = computed<OrdersPaging>(() => ({ page: this.data.page(), pageSize: this.data.pageSize() }));
  protected readonly filtered = computed(() => hasActiveFilter(this.data.filter()));

  protected clearFilters(): void {
    this.data.setFilter(EMPTY_ORDER_FILTER);
  }

  protected changePaging({ page, pageSize }: OrdersPaging): void {
    if (pageSize !== this.data.pageSize()) {
      this.data.setPageSize(pageSize);
    } else {
      this.data.page.set(page);
    }
  }

  protected editOrder(id: string): void {
    const order = this.rows().find((candidate) => candidate.id === id);
    if (order) {
      void this.openForm(order);
    }
  }

  /** Opens the form in a dialog, to create an order or, with `order`, to edit it. One dialog at a time. */
  protected async openForm(order?: Order): Promise<void> {
    if (this.dialogs.opened().length > 0) {
      return;
    }
    const { form } = this.messages.orders;
    const saving = signal(false);
    const data: OrderFormDialogData = {
      ...(order && { order }),
      saving,
      save: (draft) => this.saveOrder(draft, order),
    };
    const dialog = await this.dialogs.create<OrderFormDialogData, Order>({
      component: OrderFormDialog,
      heading: order ? fillMessage(form.editHeading, { number: order.number }) : form.createHeading,
      description: order ? form.editDescription : form.createDescription,
      data,
      /* Escape, the close button and the veil do not close it while the order is being saved. */
      canDismiss: () => !saving(),
    });
    await dialog.present();
  }

  /** Moves the selected orders to the trash. The confirmation stays open and loading until the answer, then closes. */
  protected async trashSelected(): Promise<void> {
    const ids = this.data.selected();
    if (ids.length === 0 || this.trashing()) {
      return;
    }
    const { toasts } = this.messages.orders;
    this.trashing.set(true);
    try {
      await this.data.trash(ids);
      this.notify(ids.length === 1 ? toasts.trashedOne : fillMessage(toasts.trashedMany, { count: String(ids.length) }), 'success');
    } catch {
      this.notify(toasts.trashFailed, 'error');
    } finally {
      this.trashing.set(false);
      this.table()?.closeConfirmation();
    }
  }

  private async saveOrder(draft: OrderDraft, order: Order | undefined): Promise<Order | undefined> {
    const { toasts } = this.messages.orders;
    try {
      const saved = await this.data.save(draft, order?.id);
      this.notify(fillMessage(order ? toasts.updated : toasts.created, { number: saved.number }), 'success');
      return saved;
    } catch {
      this.notify(order ? toasts.updateFailed : toasts.createFailed, 'error');
      return undefined;
    }
  }

  /** Tells the result in a toast. A toast that cannot be shown goes to the error handler and never undoes what was done. */
  private notify(description: string, severity: 'success' | 'error'): void {
    void this.toasts
      .create({ description, severity })
      .then((toast) => toast.present())
      .catch((error: unknown) => this.errors.handleError(error));
  }
}
