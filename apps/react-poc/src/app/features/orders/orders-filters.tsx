import { NphDatePicker } from '@iatec/nephos-react/nph-date-picker';
import { NphInput } from '@iatec/nephos-react/nph-input';
import { NphOption } from '@iatec/nephos-react/nph-option';
import { NphSelect } from '@iatec/nephos-react/nph-select';
import { useMessages } from '../../core/messages/use-messages';
import type { OrderFilter } from './order-filter.model';
import { ORDER_STATUSES, isOrderStatus } from './order.model';

const valueOf = (event: Event): string => (event.target as unknown as { value: string }).value ?? '';

/**
 * The filters of the list: the search, the state and the first day. It says what the person chose; what to do with the filter, such as
 * going back to the first page, is the page's. A control is bound with `value` and `onInput` or `onChange` (P147 item 5).
 */
export function OrdersFilters({ filter, onFilterChange }: { readonly filter: OrderFilter; readonly onFilterChange: (filter: OrderFilter) => void }) {
  const messages = useMessages();
  const { filters } = messages.orders;
  return (
    <div role="search" aria-label={filters.label} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 'var(--nph-space-stack)' }}>
      <NphInput
        style={{ flex: '1 1 16rem' }}
        type="search"
        iconStart="magnifying-glass"
        label={filters.search}
        placeholder={filters.searchPlaceholder}
        value={filter.search}
        onInput={(event) => onFilterChange({ ...filter, search: valueOf(event) })}
      />
      <NphSelect
        label={filters.status}
        value={filter.status}
        onChange={(event) => {
          const status = valueOf(event);
          onFilterChange({ ...filter, status: isOrderStatus(status) ? status : 'all' });
        }}
      >
        <NphOption value="all">{filters.statusAll}</NphOption>
        {ORDER_STATUSES.map((status) => (
          <NphOption key={status} value={status}>
            {messages.orders.statuses[status]}
          </NphOption>
        ))}
      </NphSelect>
      <NphDatePicker label={filters.from} labels={messages.datePicker} value={filter.from} onChange={(event) => onFilterChange({ ...filter, from: valueOf(event) })} />
    </div>
  );
}
