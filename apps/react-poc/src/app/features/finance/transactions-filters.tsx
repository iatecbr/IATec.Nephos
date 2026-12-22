import { NphCheckbox } from '@iatec/nephos-react/nph-checkbox';
import { NphFilterBar } from '@iatec/nephos-react/nph-filter-bar';
import { NphOption } from '@iatec/nephos-react/nph-option';
import { NphRadio } from '@iatec/nephos-react/nph-radio';
import { NphSelect } from '@iatec/nephos-react/nph-select';
import { useMemo, useState, type CSSProperties } from 'react';
import { checkedOfEvent, valueOfEvent } from '../../core/events/event-value';
import { fillMessage } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import { FILTER_CATEGORIES, filterChipsOf, withoutFilter } from './finance-view';
import {
  EMPTY_TRANSACTION_FILTER,
  TRANSACTION_KINDS,
  TRANSACTION_STATUSES,
  activeFilterCount,
  isTransactionCategory,
  isTransactionKind,
  type TransactionFilter,
  type TransactionStatus,
} from './finance.model';
const groupStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--nph-space-stack-snug)',
  minInlineSize: 0,
  margin: 0,
  padding: 0,
  border: 0,
};
const legendStyle: CSSProperties = {
  marginBlockEnd: 'var(--nph-space-stack-tight)',
  padding: 0,
  fontFamily: 'var(--nph-text-label-md-strong-font-family)',
  fontSize: 'var(--nph-text-label-md-strong-font-size)',
  fontWeight: 'var(--nph-text-label-md-strong-font-weight)',
  lineHeight: 'var(--nph-text-label-md-strong-line-height)',
  color: 'var(--nph-color-foreground)',
};
type FilterTexts = ReturnType<typeof useMessages>['finance'];
interface PendingProps {
  readonly pending: TransactionFilter;
  readonly onPending: (filter: TransactionFilter) => void;
}
/** The radio group of the kind of entry, with "all" first. */
function KindGroup({ pending, onPending }: PendingProps) {
  const texts = useMessages().finance;
  const f = texts.filters;
  return (
    <fieldset slot="filters" style={groupStyle}>
      <legend style={legendStyle}>{f.kind}</legend>
      <NphRadio
        name="finance-filter-kind"
        value="all"
        text={f.kindAll}
        checked={pending.kind === 'all'}
        onChange={(event) => checkedOfEvent(event) && onPending({ ...pending, kind: 'all' })}
      />
      {TRANSACTION_KINDS.map((kind) => (
        <NphRadio
          key={kind}
          name="finance-filter-kind"
          value={kind}
          text={texts.kinds[kind]}
          checked={pending.kind === kind}
          onChange={(event) => checkedOfEvent(event) && isTransactionKind(kind) && onPending({ ...pending, kind })}
        />
      ))}
    </fieldset>
  );
}
/** The checkbox group of the statuses; each box adds or removes its status from the pending list. */
function StatusGroup({ texts, pending, onStatus }: { readonly texts: FilterTexts; readonly pending: TransactionFilter; readonly onStatus: (status: TransactionStatus, on: boolean) => void }) {
  return (
    <fieldset slot="filters" style={groupStyle}>
      <legend style={legendStyle}>{texts.filters.status}</legend>
      {TRANSACTION_STATUSES.map((status) => (
        <NphCheckbox key={status} text={texts.statuses[status]} checked={pending.statuses.includes(status)} onChange={(event) => onStatus(status, checkedOfEvent(event))} />
      ))}
    </fieldset>
  );
}
/** The select of the category, with "all" first. */
function CategoryGroup({ texts, pending, onPending }: PendingProps & { readonly texts: FilterTexts }) {
  const f = texts.filters;
  return (
    <fieldset slot="filters" style={groupStyle}>
      <legend style={legendStyle}>{f.category}</legend>
      <NphSelect
        label={f.category}
        value={pending.category}
        onChange={(event) => {
          const value = valueOfEvent(event);
          onPending({ ...pending, category: isTransactionCategory(value) ? value : 'all' });
        }}
      >
        <NphOption value="all">{f.categoryAll}</NphOption>
        {FILTER_CATEGORIES.map((category) => (
          <NphOption key={category} value={category}>
            {texts.categories[category]}
          </NphOption>
        ))}
      </NphSelect>
    </fieldset>
  );
}
/** What the panel shows before Apply: a copy of the applied filter, put back on Cancel and when the panel opens. */
function usePendingFilter(filter: TransactionFilter) {
  const [pending, setPending] = useState<TransactionFilter>(filter);
  const discard = (): void => setPending(filter);
  const setStatus = (status: TransactionStatus, on: boolean): void =>
    setPending((current) => {
      const others = current.statuses.filter((candidate) => candidate !== status);
      return { ...current, statuses: on ? [...others, status] : others };
    });
  return { pending, setPending, discard, setStatus };
}
/** The words of the filter bar: its labels, the panel, the announcements and the result count. */
function barTextsOf(texts: FilterTexts, total: number) {
  const f = texts.filters;
  return {
    label: f.label,
    searchLabel: f.search,
    placeholder: f.placeholder,
    filterLabel: f.filter,
    panelTitle: f.panelTitle,
    panelDescription: f.panelDescription,
    closeLabel: f.close,
    clearLabel: f.clear,
    cancelLabel: f.cancel,
    applyLabel: f.apply,
    appliedLabel: f.applied,
    removeLabel: f.remove,
    removedText: f.removed,
    clearedText: f.cleared,
    resultText: total === 0 ? f.noResult : fillMessage(f.result, { count: String(total) }),
  };
}
/**
 * The filters of the entries, the block `nph-filter-bar` in the toolbar of the table: the search applies while the person types; the kind,
 * the statuses and the category wait in the panel until Apply. Each applied filter is a chip.
 */
export function TransactionsFilters({
  filter,
  total,
  onFilterChange,
}: {
  readonly filter: TransactionFilter;
  readonly total: number;
  readonly onFilterChange: (filter: TransactionFilter) => void;
}) {
  const messages = useMessages();
  const texts = messages.finance;
  const { pending, setPending, discard, setStatus } = usePendingFilter(filter);
  const chips = useMemo(() => filterChipsOf(filter, texts), [filter, texts]);
  return (
    <NphFilterBar
      slot="toolbar"
      {...barTextsOf(texts, total)}
      value={filter.search}
      count={activeFilterCount(filter)}
      filters={chips}
      onInput={(event) => {
        const value = valueOfEvent(event);
        if (value !== filter.search) onFilterChange({ ...filter, search: value });
      }}
      onNphFilterOpenChange={(event) => event.detail.open && discard()}
      onNphFilterApply={() => onFilterChange({ ...pending, search: filter.search })}
      onNphFilterCancel={discard}
      onNphFilterRemove={(event) => {
        onFilterChange(withoutFilter(filter, event.detail.key));
        discard();
      }}
      onNphFilterClear={() => {
        onFilterChange({ ...EMPTY_TRANSACTION_FILTER, search: filter.search });
        discard();
      }}
    >
      <KindGroup pending={pending} onPending={setPending} />
      <StatusGroup texts={texts} pending={pending} onStatus={setStatus} />
      <CategoryGroup texts={texts} pending={pending} onPending={setPending} />
    </NphFilterBar>
  );
}
