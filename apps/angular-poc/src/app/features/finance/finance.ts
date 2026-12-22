import { ChangeDetectionStrategy, Component, computed, ErrorHandler, inject, linkedSignal, resource, signal } from '@angular/core';
import { NphButtonComponent } from '@iatec/nephos-angular/nph-button';
import { NphDashboardWithCardsAndChartsComponent } from '@iatec/nephos-angular/nph-dashboard-with-cards-and-charts';
import { NphPageHeaderComponent } from '@iatec/nephos-angular/nph-page-header';
import { NphPaginatedTableComponent } from '@iatec/nephos-angular/nph-paginated-table';
import { NphToolbarComponent } from '@iatec/nephos-angular/nph-toolbar';
import { NphToastController } from '@iatec/nephos-angular/toast';
import type { NphEditPanelState } from '@iatec/nephos/nph-edit-panel';
import { fillMessage, injectMessages } from '../../core/messages/messages';
import {
  DEFAULT_TRANSACTION_SORT,
  EMPTY_TRANSACTION_FILTER,
  hasActiveTransactionFilter,
  isFinancePeriod,
  isTransactionSortKey,
  type FinancePeriod,
  type Transaction,
  type TransactionFilter,
  type TransactionPage,
  type TransactionSort,
} from './finance.model';
import { FINANCE_PAGE_SIZES } from './finance-data';
import { draftOf, EMPTY_TRANSACTION_FORM, formOf, type TransactionForm } from './finance-form';
import { FINANCE_SOURCE } from './finance-source';
import { chartsOf, columnsOf, formatTime, indicatorsOf, periodsOf, rowActionsOf, rowsOf } from './finance-view';
import { TransactionPanel } from './transaction-panel';
import { TransactionsFilters } from './transactions-filters';

/**
 * The finance page, the block `nph-dashboard-with-cards-and-charts`: the period of the page, four indicators, three charts and, in its table
 * slot, the entries of the period in an `nph-paginated-table` with the `nph-filter-bar` in its toolbar. An entry is created and edited in an
 * `nph-edit-panel` over the table; a deleted entry can come back from the toast. The data is the `FINANCE_SOURCE` a test can replace.
 */
@Component({
  selector: 'app-finance',
  imports: [
    NphButtonComponent,
    NphDashboardWithCardsAndChartsComponent,
    NphPageHeaderComponent,
    NphPaginatedTableComponent,
    NphToolbarComponent,
    TransactionPanel,
    TransactionsFilters,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-dashboard-with-cards-and-charts
      locale="pt-BR"
      [periods]="periods"
      [period]="period()"
      [periodLabel]="texts.periods.label"
      [updatedText]="updatedText()"
      [indicators]="indicators()"
      [charts]="charts()"
      [chartTexts]="texts.chartTexts"
      [indicatorsLabel]="texts.indicatorsLabel"
      [chartsLabel]="texts.chartsLabel"
      [loadingLabel]="texts.loading"
      [errorText]="texts.errorText"
      [retryLabel]="texts.retry"
      [tableTitle]="texts.table.title"
      [tableDescription]="texts.table.description"
      (nphPeriodChange)="changePeriod($event.detail.value)"
      (nphRetry)="retrySummary($event.detail.kind)"
    >
      <nph-page-header slot="header">
        {{ messages.navigation.finance }}
        <span slot="subtitle">{{ messages.pages.financeDescription }}</span>
        <nph-button slot="actions" severity="secondary" emphasis="ghost" iconStart="download" (click)="notify(texts.toasts.exported, 'info')">
          {{ texts.export }}
        </nph-button>
        <nph-button slot="actions" iconStart="plus" (click)="openCreate()">{{ texts.create }}</nph-button>
      </nph-page-header>
      <nph-paginated-table
        slot="table"
        selectable
        [label]="texts.table.title"
        [columns]="columns"
        [rows]="rows()"
        [loading]="list.isLoading()"
        [sortKey]="sortOrder().key"
        [sortDirection]="sortOrder().direction"
        [selected]="selected()"
        [selectAllLabel]="texts.table.selectAll"
        [selectLabel]="texts.table.select"
        [selectedText]="texts.table.selected"
        [actions]="actions"
        [actionsLabel]="texts.table.actions"
        [noValueLabel]="texts.table.noValue"
        [emptyHeading]="filtered() ? texts.table.noResultsHeading : texts.table.emptyHeading"
        [emptyDescription]="filtered() ? texts.table.noResultsDescription : texts.table.emptyDescription"
        [clearLabel]="filtered() ? texts.table.clearFilters : ''"
        [errorText]="list.error() !== undefined ? texts.table.errorText : ''"
        [retryLabel]="texts.table.retry"
        [page]="page()"
        [pageSize]="pageSize()"
        [pageSizes]="pageSizes"
        [totalItems]="total()"
        [paginationLabel]="texts.table.pagination"
        [pageLabel]="texts.table.page"
        [firstLabel]="texts.table.first"
        [previousLabel]="texts.table.previous"
        [nextLabel]="texts.table.next"
        [lastLabel]="texts.table.last"
        [positionText]="texts.table.position"
        [pageSizeLabel]="texts.table.pageSize"
        [pageStatusText]="texts.table.pageStatus"
        [sortAscendingText]="texts.table.sortAscending"
        [sortDescendingText]="texts.table.sortDescending"
        (nphSortChange)="changeSort($event.detail.key, $event.detail.direction)"
        (nphPageChange)="changePage($event.detail.page, $event.detail.pageSize)"
        (nphSelectionChange)="selected.set($event.detail.selected)"
        (nphRowAction)="rowAction($event.detail.row, $event.detail.action)"
        (nphFilterClear)="changeFilter(emptyFilter)"
        (nphAction)="list.reload()"
      >
        <app-transactions-filters slot="toolbar" [filter]="filter()" [total]="total()" (filterChange)="changeFilter($event)" />
        @if (selected().length > 0) {
          <nph-toolbar slot="bulk" type="bulk" [label]="texts.table.bulkToolbar">
            <nph-button severity="secondary" emphasis="ghost" (click)="selected.set([])">{{ texts.table.clearSelection }}</nph-button>
            <nph-button slot="end" severity="secondary" iconStart="check" (click)="markSelectedPaid()">{{ texts.table.markPaid }}</nph-button>
          </nph-toolbar>
        }
      </nph-paginated-table>
    </nph-dashboard-with-cards-and-charts>
    <app-transaction-panel
      [open]="panelOpen()"
      [editing]="editingId() !== null"
      [initial]="panelForm()"
      [state]="panelState()"
      [loadFailed]="panelLoadFailed()"
      [overdue]="panelOverdue()"
      (save)="save($event)"
      (close)="closePanel()"
      (remove)="removeFromPanel()"
      (retry)="retryEntry()"
    />
  `,
  /* The block measures its own width, so it gets the width of the content column up to layout/max-app. */
  styles: `
    :host {
      display: block;
      max-inline-size: var(--nph-layout-max-app);
    }
  `,
})
export class Finance {
  protected readonly messages = injectMessages();
  protected readonly texts = this.messages.finance;
  private readonly source = inject(FINANCE_SOURCE);
  private readonly toasts = inject(NphToastController);
  private readonly errors = inject(ErrorHandler);
  protected readonly emptyFilter = EMPTY_TRANSACTION_FILTER;
  /* The quarter has pages to turn; the month of the data fits in one. */
  protected readonly period = signal<FinancePeriod>('quarter');
  protected readonly filter = signal<TransactionFilter>(EMPTY_TRANSACTION_FILTER);
  protected readonly sortOrder = signal<TransactionSort>(DEFAULT_TRANSACTION_SORT);
  protected readonly page = signal(1);
  protected readonly pageSize = signal<number>(FINANCE_PAGE_SIZES[0]);
  protected readonly selected = signal<readonly string[]>([]);
  protected readonly summary = resource({ params: () => this.period(), loader: ({ params }) => this.source.summary(params) });
  protected readonly list = resource({
    params: () => ({ period: this.period(), filter: this.filter(), sort: this.sortOrder(), page: this.page(), pageSize: this.pageSize() }),
    loader: ({ params }) => this.source.list(params),
  });
  /** The last page that arrived: it stays on screen while the next one loads, so the table does not blink. */
  private readonly currentList = linkedSignal<TransactionPage | undefined, TransactionPage | undefined>({
    source: () => (this.list.hasValue() ? this.list.value() : undefined),
    computation: (next, previous) => next ?? previous?.value,
  });
  /* The cards wait only for a new period. After a change of an entry the numbers are read again behind the cards, which keep the last ones. */
  private readonly current = computed(() => {
    const value = this.summary.hasValue() ? this.summary.value() : undefined;
    return value?.period === this.period() ? value : undefined;
  });
  private readonly failed = computed(() => this.summary.error() !== undefined);
  protected readonly indicators = computed(() => indicatorsOf(this.current(), this.texts, this.failed()));
  protected readonly charts = computed(() => chartsOf(this.current(), this.texts, this.failed()));
  protected readonly updatedText = computed(() => {
    const current = this.current();
    return current ? fillMessage(this.texts.updated, { time: formatTime(current.updatedAt) }) : '';
  });
  protected readonly periods = periodsOf(this.texts);
  protected readonly columns = columnsOf(this.texts);
  protected readonly actions = rowActionsOf(this.texts);
  protected readonly pageSizes = [...FINANCE_PAGE_SIZES];
  protected readonly rows = computed(() => rowsOf(this.currentList()?.rows ?? [], this.texts));
  protected readonly total = computed(() => this.currentList()?.total ?? 0);
  protected readonly filtered = computed(() => hasActiveTransactionFilter(this.filter()));
  /* The panel: open on a new entry or on one read again, with the state the page sets. */
  protected readonly panelOpen = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly panelForm = signal<TransactionForm | undefined>(undefined);
  protected readonly panelState = signal<NphEditPanelState>('rest');
  protected readonly panelLoadFailed = signal(false);
  protected readonly panelOverdue = signal(false);

  /** Tells the result in a toast. A toast that cannot be shown goes to the error handler and never undoes what was done. */
  protected notify(description: string, severity: 'success' | 'error' | 'info', undo?: () => Promise<void>): void {
    void this.showToast(description, severity, undo);
  }

  private async showToast(description: string, severity: 'success' | 'error' | 'info', undo?: () => Promise<void>): Promise<void> {
    try {
      const toast = await this.toasts.create({ description, severity, ...(undo && { action: { text: this.texts.toasts.undo, handler: undo } }) });
      await toast.present();
    } catch (error: unknown) {
      this.errors.handleError(error);
    }
  }
  private refresh(): void {
    this.list.reload();
    this.summary.reload();
  }
  protected changePeriod(value: string): void {
    if (!isFinancePeriod(value) || value === this.period()) return;
    this.period.set(value);
    this.page.set(1);
    this.selected.set([]);
  }
  protected retrySummary(kind: string): void {
    /* Every card comes from one read, so Try again on one card reads them all. */
    if (kind === 'indicator' || kind === 'chart') this.summary.reload();
  }
  protected changeFilter(next: TransactionFilter): void {
    this.filter.set(next);
    this.page.set(1);
  }
  protected changeSort(key: string, direction: string): void {
    this.sortOrder.set(
      isTransactionSortKey(key) && (direction === 'ascending' || direction === 'descending') ? { key, direction } : DEFAULT_TRANSACTION_SORT,
    );
    this.page.set(1);
  }
  protected changePage(page: number, pageSize: number | null): void {
    const size = pageSize ?? this.pageSize();
    this.page.set(size === this.pageSize() ? page : 1);
    this.pageSize.set(size);
  }
  protected openCreate(): void {
    this.editingId.set(null);
    this.panelForm.set({ ...EMPTY_TRANSACTION_FORM });
    this.panelState.set('rest');
    this.panelLoadFailed.set(false);
    this.panelOverdue.set(false);
    this.panelOpen.set(true);
  }
  private async loadEntry(id: string): Promise<void> {
    this.panelForm.set(undefined);
    this.panelLoadFailed.set(false);
    try {
      const transaction = await this.source.get(id);
      if (this.editingId() !== id) return;
      this.panelForm.set(formOf(transaction));
      this.panelOverdue.set(transaction.status === 'overdue');
    } catch {
      if (this.editingId() === id) this.panelLoadFailed.set(true);
    }
  }
  protected openEdit(id: string): void {
    this.editingId.set(id);
    this.panelState.set('rest');
    this.panelOverdue.set(false);
    this.panelOpen.set(true);
    void this.loadEntry(id);
  }
  protected retryEntry(): void {
    const id = this.editingId();
    if (id !== null) void this.loadEntry(id);
  }
  protected closePanel(): void {
    this.panelOpen.set(false);
    this.editingId.set(null);
  }
  protected async save(form: TransactionForm): Promise<void> {
    const id = this.editingId();
    this.panelState.set('saving');
    try {
      if (id === null) await this.source.create(draftOf(form));
      else await this.source.update(id, draftOf(form));
      this.panelState.set('rest');
      this.closePanel();
      this.refresh();
      this.notify(id === null ? this.texts.toasts.created : this.texts.toasts.updated, 'success');
    } catch {
      /* The fields stay as they are and the panel shows the error at the top of its body. */
      this.panelState.set('save-error');
    }
  }
  private async remove(id: string): Promise<void> {
    const { toasts } = this.texts;
    try {
      const removed: Transaction = await this.source.remove(id);
      this.selected.update((keys) => keys.filter((key) => key !== id));
      this.refresh();
      this.notify(fillMessage(toasts.removed, { description: removed.description }), 'success', async () => {
        await this.source.restore(removed);
        this.refresh();
        this.notify(toasts.restored, 'info');
      });
    } catch {
      this.notify(toasts.failed, 'error');
    }
  }
  protected removeFromPanel(): void {
    const id = this.editingId();
    this.closePanel();
    if (id !== null) void this.remove(id);
  }
  private async duplicate(id: string): Promise<void> {
    try {
      const original = await this.source.get(id);
      await this.source.create(draftOf({ ...formOf(original), paid: false }));
      this.refresh();
      this.notify(this.texts.toasts.duplicated, 'success');
    } catch {
      this.notify(this.texts.toasts.failed, 'error');
    }
  }
  protected rowAction(row: string, action: string): void {
    if (action === 'edit') this.openEdit(row);
    else if (action === 'duplicate') void this.duplicate(row);
    else if (action === 'remove') void this.remove(row);
  }
  protected async markSelectedPaid(): Promise<void> {
    const ids = this.selected();
    if (ids.length === 0) return;
    const { toasts } = this.texts;
    try {
      const changed = await this.source.markPaid(ids);
      this.selected.set([]);
      this.refresh();
      this.notify(changed === 0 ? toasts.nothingToPay : fillMessage(toasts.markedPaid, { count: String(changed) }), changed === 0 ? 'info' : 'success');
    } catch {
      this.notify(toasts.failed, 'error');
    }
  }
}
