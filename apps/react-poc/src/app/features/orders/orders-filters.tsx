import { NphDatePicker } from '@iatec/nephos-react/nph-date-picker';
import { NphFilterBar } from '@iatec/nephos-react/nph-filter-bar';
import { NphRadio } from '@iatec/nephos-react/nph-radio';
import type { NphFilterBarFilter } from '@iatec/nephos/nph-filter-bar';
import { useMemo, useState, type CSSProperties } from 'react';
import { checkedOfEvent, valueOfEvent } from '../../core/events/event-value';
import { formatFullDay } from '../../core/format';
import { fillMessage } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import type { OrderFilter } from './order-filter.model';
import { ORDER_STATUSES, isOrderStatus, type OrderStatus } from './order.model';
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
type OrdersMessages = ReturnType<typeof useMessages>;
/** What the panel shows before Apply: a copy of the applied filter, put back on Cancel and when the panel opens. */
function usePendingFilter(filter: OrderFilter, onFilterChange: (filter: OrderFilter) => void) {
  const [pendingStatus, setPendingStatus] = useState<OrderStatus | 'all'>(filter.status);
  const [pendingFrom, setPendingFrom] = useState<string>(filter.from);
  const discard = (): void => {
    setPendingStatus(filter.status);
    setPendingFrom(filter.from);
  };
  const remove = (key: string): void => {
    onFilterChange(key === 'status' ? { ...filter, status: 'all' } : { ...filter, from: '' });
    setPendingStatus(key === 'status' ? 'all' : filter.status);
    setPendingFrom(key === 'status' ? filter.from : '');
  };
  const clear = (): void => {
    onFilterChange({ ...filter, status: 'all', from: '' });
    setPendingStatus('all');
    setPendingFrom('');
  };
  return { pendingStatus, setPendingStatus, pendingFrom, setPendingFrom, discard, remove, clear };
}
/** The chips of the applied filters, kept by identity because the filter bar compares its list property that way. */
function useOrderChips(filter: OrderFilter, messages: OrdersMessages): NphFilterBarFilter[] {
  const f = messages.orders.filters;
  return useMemo<NphFilterBarFilter[]>(() => {
    const list: NphFilterBarFilter[] = [];
    if (filter.status !== 'all') list.push({ key: 'status', text: fillMessage(f.chip, { field: f.status, value: messages.orders.statuses[filter.status] }) });
    if (filter.from !== '') list.push({ key: 'from', text: fillMessage(f.chip, { field: f.from, value: formatFullDay(filter.from) }) });
    return list;
  }, [filter.status, filter.from, f, messages]);
}
interface FilterGroupsProps {
  readonly pendingStatus: OrderStatus | 'all';
  readonly pendingFrom: string;
  readonly onStatus: (status: OrderStatus | 'all') => void;
  readonly onFrom: (from: string) => void;
}
/** The two groups of the filter panel, the state and the first day, shown as the slotted content of the filter bar. */
function FilterGroups({ pendingStatus, pendingFrom, onStatus, onFrom }: FilterGroupsProps) {
  const messages = useMessages();
  const f = messages.orders.filters;
  const choose = (status: string): void => onStatus(isOrderStatus(status) ? status : 'all');
  return (
    <>
      <fieldset slot="filters" style={groupStyle}>
        <legend style={legendStyle}>{f.status}</legend>
        <NphRadio name="orders-filter-status" value="all" text={f.statusAll} checked={pendingStatus === 'all'} onChange={(event) => checkedOfEvent(event) && choose('all')} />
        {ORDER_STATUSES.map((status) => (
          <NphRadio
            key={status}
            name="orders-filter-status"
            value={status}
            text={messages.orders.statuses[status]}
            checked={pendingStatus === status}
            onChange={(event) => checkedOfEvent(event) && choose(status)}
          />
        ))}
      </fieldset>
      <fieldset slot="filters" style={groupStyle}>
        <legend style={legendStyle}>{f.from}</legend>
        <NphDatePicker label={f.from} labels={messages.datePicker} value={pendingFrom} onChange={(event) => onFrom(valueOfEvent(event))} />
      </fieldset>
    </>
  );
}
/**
 * The filters of the list, the block `nph-filter-bar`: the search applies while the person types, and the state and the first day wait in the
 * panel until Apply. Each applied filter is a chip the person can remove. It says what the person chose; what to do with the filter, such as
 * going back to the first page, is the page's.
 */
export function OrdersFilters({ filter, total, onFilterChange }: { readonly filter: OrderFilter; readonly total: number; readonly onFilterChange: (filter: OrderFilter) => void }) {
  const messages = useMessages();
  const { filters: f } = messages.orders;
  const pending = usePendingFilter(filter, onFilterChange);
  const count = (filter.status === 'all' ? 0 : 1) + (filter.from === '' ? 0 : 1);
  const chips = useOrderChips(filter, messages);
  return (
    <NphFilterBar
      label={f.label}
      searchLabel={f.search}
      placeholder={f.searchPlaceholder}
      value={filter.search}
      filterLabel={f.filter}
      count={count}
      filters={chips}
      panelTitle={f.panelTitle}
      panelDescription={f.panelDescription}
      closeLabel={f.close}
      clearLabel={f.clear}
      cancelLabel={f.cancel}
      applyLabel={f.apply}
      appliedLabel={f.applied}
      removeLabel={f.remove}
      removedText={f.removed}
      clearedText={f.cleared}
      resultText={total === 0 ? f.noResult : fillMessage(f.result, { count: String(total) })}
      onInput={(event) => {
        const value = valueOfEvent(event);
        if (value !== filter.search) onFilterChange({ ...filter, search: value });
      }}
      onNphFilterOpenChange={(event) => event.detail.open && pending.discard()}
      onNphFilterApply={() => onFilterChange({ ...filter, status: pending.pendingStatus, from: pending.pendingFrom })}
      onNphFilterCancel={pending.discard}
      onNphFilterRemove={(event) => pending.remove(event.detail.key)}
      onNphFilterClear={pending.clear}
    >
      <FilterGroups pendingStatus={pending.pendingStatus} pendingFrom={pending.pendingFrom} onStatus={pending.setPendingStatus} onFrom={pending.setPendingFrom} />
    </NphFilterBar>
  );
}
