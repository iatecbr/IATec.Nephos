import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, model } from '@angular/core';
import { NphCheckboxComponent } from '@iatec/nephos-angular/nph-checkbox';
import { NphFilterBarComponent } from '@iatec/nephos-angular/nph-filter-bar';
import { NphOptionComponent } from '@iatec/nephos-angular/nph-option';
import { NphRadioComponent } from '@iatec/nephos-angular/nph-radio';
import { NphSelectComponent } from '@iatec/nephos-angular/nph-select';
import { fillMessage, injectMessages } from '../../core/messages/messages';
import { checkedOfEvent, valueOfEvent } from '../../shared/forms/event-target';
import {
  activeFilterCount,
  EMPTY_TRANSACTION_FILTER,
  isTransactionCategory,
  isTransactionKind,
  TRANSACTION_KINDS,
  TRANSACTION_STATUSES,
  type TransactionFilter,
  type TransactionStatus,
} from './finance.model';
import { FILTER_CATEGORIES, filterChipsOf, withoutFilter } from './finance-view';

/**
 * The filters of the entries, the block `nph-filter-bar` in the toolbar of the table: the search applies while the person types; the kind,
 * the statuses and the category wait in the panel until Apply. Each applied filter is a chip.
 */
@Component({
  selector: 'app-transactions-filters',
  imports: [NphCheckboxComponent, NphFilterBarComponent, NphOptionComponent, NphRadioComponent, NphSelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-filter-bar
      [label]="texts.label"
      [searchLabel]="texts.search"
      [placeholder]="texts.placeholder"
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
        <legend class="legend">{{ texts.kind }}</legend>
        <nph-radio name="finance-filter-kind" value="all" [text]="texts.kindAll" [checked]="pending().kind === 'all'" (change)="setKind('all')" />
        @for (kind of kinds; track kind) {
          <nph-radio
            name="finance-filter-kind"
            [attr.value]="kind"
            [text]="messages.finance.kinds[kind]"
            [checked]="pending().kind === kind"
            (change)="setKind(kind)"
          />
        }
      </fieldset>
      <fieldset slot="filters" class="group">
        <legend class="legend">{{ texts.status }}</legend>
        @for (status of statuses; track status) {
          <nph-checkbox [text]="messages.finance.statuses[status]" [checked]="pending().statuses.includes(status)" (change)="setStatus(status, $event)" />
        }
      </fieldset>
      <fieldset slot="filters" class="group">
        <legend class="legend">{{ texts.category }}</legend>
        <nph-select [label]="texts.category" [value]="pending().category" (change)="setCategory($event)">
          <nph-option value="all">{{ texts.categoryAll }}</nph-option>
          @for (category of categories; track category) {
            <nph-option [attr.value]="category">{{ messages.finance.categories[category] }}</nph-option>
          }
        </nph-select>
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
export class TransactionsFilters {
  readonly filter = model.required<TransactionFilter>();
  /** How many entries the filter finds: the filter bar says it to the screen reader. */
  readonly total = input.required<number>();
  protected readonly messages = injectMessages();
  protected readonly texts = this.messages.finance.filters;
  protected readonly kinds = TRANSACTION_KINDS;
  protected readonly statuses = TRANSACTION_STATUSES;
  protected readonly categories = FILTER_CATEGORIES;
  /** What the panel shows before Apply: a copy of the applied filter, put back on Cancel and when the panel opens. */
  protected readonly pending = linkedSignal(() => this.filter());
  protected readonly count = computed(() => activeFilterCount(this.filter()));
  protected readonly chips = computed(() => filterChipsOf(this.filter(), this.messages.finance));
  protected readonly resultText = computed(() =>
    this.total() === 0 ? this.texts.noResult : fillMessage(this.texts.result, { count: String(this.total()) }),
  );
  protected setKind(value: string): void {
    this.pending.update((current) => ({ ...current, kind: isTransactionKind(value) ? value : 'all' }));
  }
  protected setStatus(status: TransactionStatus, event: Event): void {
    const on = checkedOfEvent(event);
    this.pending.update((current) => {
      const others = current.statuses.filter((candidate) => candidate !== status);
      return { ...current, statuses: on ? [...others, status] : others };
    });
  }
  protected setCategory(event: Event): void {
    const value = valueOfEvent(event);
    this.pending.update((current) => ({ ...current, category: isTransactionCategory(value) ? value : 'all' }));
  }
  /** The search applies as the person types: the filter bar re-fires the native `input` of its field on its host. */
  protected search(event: Event): void {
    const value = valueOfEvent(event, 'currentTarget');
    if (value !== this.filter().search) {
      this.filter.update((current) => ({ ...current, search: value }));
    }
  }
  protected discard(): void {
    this.pending.set(this.filter());
  }
  protected apply(): void {
    this.filter.update((current) => ({ ...this.pending(), search: current.search }));
  }
  protected remove(key: string): void {
    this.filter.update((current) => withoutFilter(current, key));
    this.discard();
  }
  protected clear(): void {
    this.filter.update((current) => ({ ...EMPTY_TRANSACTION_FILTER, search: current.search }));
    this.discard();
  }
}
