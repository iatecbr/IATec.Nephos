import { NphDialogFooter, useNphDialogOverlay } from '@iatec/nephos-react';
import { NphButton } from '@iatec/nephos-react/nph-button';
import { NphDatePicker } from '@iatec/nephos-react/nph-date-picker';
import { NphField } from '@iatec/nephos-react/nph-field';
import { NphInput } from '@iatec/nephos-react/nph-input';
import { NphOption } from '@iatec/nephos-react/nph-option';
import { NphSelect } from '@iatec/nephos-react/nph-select';
import { useState, type FormEvent } from 'react';
import { useMessages } from '../../core/messages/use-messages';
import { OrderStatusBadge } from './order-status-badge';
import { ORDER_STATUSES, isOrderStatus, type Order, type OrderDraft } from './order.model';

/** What the opener gives the dialog: the order to edit, if any, and how to save. */
export interface OrderFormDialogData {
  /** The order being edited; absent when a new one is created. */
  readonly order?: Order;
  /** True while the order is being saved. The opener reads it to keep the dialog open, and the dialog writes it. */
  readonly saving: { current: boolean };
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

const valueOf = (event: Event): string => (event.target as unknown as { value: string }).value ?? '';

type Field = 'customer' | 'status' | 'total' | 'createdAt';

const NOT_TOUCHED: ReadonlySet<Field> = new Set();
const ALL_FIELDS: ReadonlySet<Field> = new Set<Field>(['customer', 'status', 'total', 'createdAt']);

/**
 * The form of an order, inside the dialog the controller opens. It validates on its own, shows each error in `nph-field` once the field was
 * touched or a save was tried, and keeps the dialog open while it saves.
 */
export function OrderFormDialog() {
  const messages = useMessages();
  const overlay = useNphDialogOverlay<OrderFormDialogData, Order>();
  const data = overlay.data as OrderFormDialogData;
  const texts = messages.orders.form;
  const [model, setModel] = useState({
    customer: data.order?.customer ?? '',
    status: data.order?.status ?? '',
    total: data.order ? String(data.order.total) : '',
    createdAt: data.order?.createdAt ?? '',
  });
  const [touched, setTouched] = useState<ReadonlySet<Field>>(NOT_TOUCHED);
  const [saving, setSaving] = useState(false);

  const errors: Readonly<Record<Field, string>> = {
    customer: model.customer === '' ? texts.customerRequired : model.customer.trim().length < MIN_CUSTOMER_LENGTH ? texts.customerShort : '',
    status: model.status === '' ? texts.statusRequired : '',
    total: Number.isFinite(readTotal(model.total)) && readTotal(model.total) > 0 ? '' : texts.totalInvalid,
    createdAt: model.createdAt === '' ? texts.createdAtRequired : '',
  };
  /** The error of a field, once the person left it or tried to save: before that the form says nothing. */
  const message = (field: Field): string => (touched.has(field) ? errors[field] : '');
  const touch = (field: Field) => setTouched((current) => new Set(current).add(field));
  const change = (field: Field, value: string) => setModel((current) => ({ ...current, [field]: value }));

  /** Validates, saves, and closes the dialog with the saved order. A failed save keeps it open. */
  async function save(): Promise<void> {
    if (saving) return;
    setTouched(ALL_FIELDS);
    if (Object.values(errors).some((error) => error !== '') || !isOrderStatus(model.status)) return;
    setSaving(true);
    data.saving.current = true;
    let saved: Order | undefined;
    try {
      saved = await data.save({ customer: model.customer.trim(), status: model.status, total: readTotal(model.total), createdAt: model.createdAt });
    } finally {
      data.saving.current = false;
      setSaving(false);
    }
    if (saved) await overlay.dismiss(saved, 'saved');
  }

  return (
    <>
      <form
        noValidate
        style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nph-space-stack)' }}
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          void save();
        }}
      >
        {data.order ? (
          <p style={{ display: 'flex', alignItems: 'center', gap: 'var(--nph-space-inline)', margin: 0, color: 'var(--nph-color-muted-foreground)' }}>
            <span>{texts.statusLabel}</span>
            <OrderStatusBadge status={data.order.status} />
          </p>
        ) : null}
        <NphField required label={texts.customer} error={message('customer')}>
          <NphInput autocomplete="off" value={model.customer} onInput={(event) => change('customer', valueOf(event))} onBlur={() => touch('customer')} />
        </NphField>
        <NphField required label={texts.status} error={message('status')}>
          <NphSelect
            placeholder={texts.statusPlaceholder}
            value={model.status}
            onChange={(event) => change('status', valueOf(event))}
            onBlur={() => touch('status')}
          >
            {ORDER_STATUSES.map((status) => (
              <NphOption key={status} value={status}>
                {messages.orders.statuses[status]}
              </NphOption>
            ))}
          </NphSelect>
        </NphField>
        <NphField required label={texts.total} error={message('total')}>
          <NphInput prefixText={texts.totalPrefix} value={model.total} onInput={(event) => change('total', valueOf(event))} onBlur={() => touch('total')} />
        </NphField>
        <NphDatePicker
          label={texts.createdAt}
          labels={messages.datePicker}
          error={message('createdAt')}
          value={model.createdAt}
          onChange={(event) => {
            change('createdAt', valueOf(event));
            touch('createdAt');
          }}
        />
      </form>
      <NphDialogFooter>
        <NphButton severity="secondary" emphasis="outline" disabled={saving} onClick={() => void overlay.dismiss(undefined, 'cancel')}>{texts.cancel}</NphButton>
        <NphButton loading={saving} onClick={() => void save()}>{texts.save}</NphButton>
      </NphDialogFooter>
    </>
  );
}
