import { CurrencyPipe, DatePipe } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, computed, inject, Injector, input, output, viewChild } from '@angular/core';
import { NphButtonComponent } from '@iatec/nephos-angular/nph-button';
import { NphPaginatedTableComponent } from '@iatec/nephos-angular/nph-paginated-table';
import { NphPopconfirmComponent } from '@iatec/nephos-angular/nph-popconfirm';
import { NphToolbarComponent } from '@iatec/nephos-angular/nph-toolbar';
import type { NphDataTableColumn, NphDataTableRow } from '@iatec/nephos/nph-data-table';
import type { NphDropdownMenuEntry } from '@iatec/nephos/nph-dropdown-menu';
import { fillMessage, injectMessages } from '../../../core/messages/messages';
import { isOrderSortKey, NO_ORDER_SORT, type OrderSort } from '../order-filter.model';
import type { Order } from '../order.model';
import { ORDER_STATUS_SEVERITY } from './order-status-badge';

/** Where the person is in the list: the page and how many orders it holds. */
export interface OrdersPaging {
  readonly page: number;
  readonly pageSize: number;
}

/** The id of the button that opens the confirmation: the popconfirm looks its trigger up by it. */
const TRASH_TRIGGER_ID = 'orders-trash-trigger';

/**
 * The orders as a table, the block `nph-paginated-table`: sorting, selection, paging, the actions of a row and the load error. The data comes in already filtered, sorted and cut to the page;
 * the table says what the person chose and changes nothing by itself.
 */
@Component({
  selector: 'app-orders-table',
  imports: [NphButtonComponent, NphPaginatedTableComponent, NphPopconfirmComponent, NphToolbarComponent],
  providers: [CurrencyPipe, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-paginated-table
      selectable
      [label]="messages.orders.table.label"
      [columns]="columns()"
      [rows]="tableRows()"
      [loading]="loading()"
      [sortKey]="sort().key"
      [sortDirection]="sort().direction"
      [selected]="selected()"
      [selectAllLabel]="messages.orders.table.selectAll"
      [selectLabel]="messages.orders.table.select"
      [selectedText]="messages.orders.table.selected"
      [actions]="actions"
      [actionsLabel]="messages.orders.table.actions"
      [noValueLabel]="messages.orders.table.noValue"
      [emptyHeading]="filtered() ? messages.orders.table.noResultsHeading : messages.orders.table.emptyHeading"
      [emptyDescription]="filtered() ? messages.orders.table.noResultsDescription : messages.orders.table.emptyDescription"
      [clearLabel]="filtered() ? messages.orders.table.clearFilters : ''"
      [page]="paging().page"
      [pageSize]="paging().pageSize"
      [pageSizes]="pageSizes()"
      [totalItems]="total()"
      [paginationLabel]="messages.orders.table.pagination"
      [pageLabel]="messages.orders.table.page"
      [firstLabel]="messages.orders.table.first"
      [previousLabel]="messages.orders.table.previous"
      [nextLabel]="messages.orders.table.next"
      [lastLabel]="messages.orders.table.last"
      [positionText]="messages.orders.table.position"
      [pageSizeLabel]="messages.orders.table.pageSize"
      [pageStatusText]="messages.orders.table.pageStatus"
      [sortAscendingText]="messages.orders.table.sortAscending"
      [sortDescendingText]="messages.orders.table.sortDescending"
      [errorText]="failed() ? messages.orders.table.errorText : ''"
      [retryLabel]="messages.states.retry"
      (nphSortChange)="changeSort($event.detail.key, $event.detail.direction)"
      (nphSelectionChange)="selectionChange.emit($event.detail.selected)"
      (nphPageChange)="changePage($event.detail.page, $event.detail.pageSize)"
      (nphRowAction)="rowAction($event.detail.row, $event.detail.action)"
      (nphFilterClear)="filterClear.emit()"
      (nphAction)="retry.emit()"
    >
      <nph-toolbar slot="toolbar" type="page" [label]="messages.orders.table.toolbar">
        <nph-button #createButton="nphButton" slot="end" id="orders-create" iconStart="plus" (click)="create.emit()">{{ messages.orders.actions.create }}</nph-button>
      </nph-toolbar>
      @if (selected().length > 0) {
        <nph-toolbar slot="bulk" type="bulk" [label]="messages.orders.table.bulkToolbar">
          <nph-button
            severity="secondary"
            emphasis="ghost"
            (click)="selectionChange.emit([])"
          >
            {{ messages.orders.table.clearSelection }}
          </nph-button>
          <nph-button
            slot="end"
            severity="danger"
            emphasis="ghost"
            iconStart="trash"
            [attr.id]="triggerId"
          >
            {{ messages.orders.actions.trash }}
          </nph-button>
        </nph-toolbar>
      }
    </nph-paginated-table>
    <nph-popconfirm
      type="destructive"
      [for]="triggerId"
      [heading]="trashHeading()"
      [description]="messages.orders.trash.description"
      [confirmLabel]="messages.orders.trash.confirm"
      [cancelLabel]="messages.orders.trash.cancel"
      [returnFocusTo]="createButton.element"
      [loading]="trashing()"
      (nphConfirm)="confirmTrash($event)"
      (nphCancel)="keepWhileTrashing($event)"
    />
  `,
  styles: `
    :host {
      display: block;
    }
  `,
})
export class OrdersTable {
  readonly rows = input.required<readonly Order[]>();
  readonly total = input.required<number>();
  readonly paging = input.required<OrdersPaging>();
  readonly pageSizes = input.required<readonly number[]>();
  readonly sort = input.required<OrderSort>();
  readonly selected = input.required<readonly string[]>();
  /** A page is on its way: the cells show a skeleton. */
  readonly loading = input(false);
  /** A filter is on, so an empty list means "no result" and offers to clear the filters. */
  readonly filtered = input(false);
  /** The orders are going to the trash: the confirmation stays open and its button loads until the page calls `closeConfirmation`. */
  readonly trashing = input(false);
  /** The page could not be read: the table keeps its header and shows the error with Try again under it. */
  readonly failed = input(false);

  readonly create = output();
  readonly edit = output<string>();
  /** The person confirmed moving the selected orders to the trash. */
  readonly trash = output();
  readonly sortChange = output<OrderSort>();
  readonly pagingChange = output<OrdersPaging>();
  readonly selectionChange = output<readonly string[]>();
  readonly filterClear = output();
  readonly retry = output();

  protected readonly messages = injectMessages();
  protected readonly triggerId = TRASH_TRIGGER_ID;
  private readonly currency = inject(CurrencyPipe);
  private readonly date = inject(DatePipe);
  private readonly injector = inject(Injector);
  private readonly confirmation = viewChild(NphPopconfirmComponent);
  private readonly createButton = viewChild<NphButtonComponent>('createButton');

  protected readonly actions: readonly NphDropdownMenuEntry[] = [{ value: 'edit', text: this.messages.orders.actions.edit, icon: 'pen' }];

  protected readonly columns = computed<NphDataTableColumn[]>(() => {
    const { columns } = this.messages.orders;
    return [
      { key: 'number', header: columns.number, sortable: true },
      { key: 'customer', header: columns.customer, sortable: true },
      { key: 'status', header: columns.status, sortable: true },
      { key: 'total', header: columns.total, align: 'end', sortable: true },
      { key: 'createdAt', header: columns.createdAt, sortable: true },
    ];
  });

  protected readonly tableRows = computed<NphDataTableRow[]>(() =>
    this.rows().map((order) => ({
      key: order.id,
      name: order.customer,
      cells: {
        number: order.number,
        customer: order.customer,
        status: { type: 'badge', text: this.messages.orders.statuses[order.status], severity: ORDER_STATUS_SEVERITY[order.status] },
        total: this.currency.transform(order.total, 'BRL', 'symbol', '1.2-2'),
        createdAt: this.date.transform(order.createdAt, 'dd/MM/yyyy'),
      },
    })),
  );

  protected readonly trashHeading = computed(() => {
    const count = this.selected().length;
    const { headingOne, headingMany } = this.messages.orders.trash;
    return count === 1 ? headingOne : fillMessage(headingMany, { count: String(count) });
  });

  protected changeSort(key: string, direction: string): void {
    if (isOrderSortKey(key) && (direction === 'ascending' || direction === 'descending')) {
      this.sortChange.emit({ key, direction });
    } else {
      this.sortChange.emit(NO_ORDER_SORT);
    }
  }

  protected changePage(page: number, pageSize: number | null): void {
    this.pagingChange.emit({ page, pageSize: pageSize ?? this.paging().pageSize });
  }

  protected rowAction(row: string, action: string): void {
    if (action === 'edit') {
      this.edit.emit(row);
    }
  }

  protected confirmTrash(event: CustomEvent<null>): void {
    /* The confirmation stays open while the orders go: the page closes it with `closeConfirmation` when the answer is in. */
    event.preventDefault();
    this.trash.emit();
  }

  protected keepWhileTrashing(event: Event): void {
    if (this.trashing() && event.cancelable) {
      event.preventDefault();
    }
  }

  /**
   * Closes the confirmation after the next render and paint. When the orders did not go, the focus goes back to the button that opened it.
   * When they went, that button left with the bulk bar and the focus inside the confirmation left with it, so the confirmation has no focus
   * to give back: the focus goes to the create button, which the table draws again with the page bar, unless the person already moved it.
   */
  closeConfirmation(): void {
    afterNextRender(
      () => {
        requestAnimationFrame(() => {
          const element = this.confirmation()?.element;
          if (element) {
            element.open = false;
          }
          if (document.activeElement === null || document.activeElement === document.body) {
            this.createButton()?.element.focus();
          }
        });
      },
      { injector: this.injector },
    );
  }
}
