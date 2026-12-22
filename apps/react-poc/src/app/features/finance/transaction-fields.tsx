import { NphDatePicker } from '@iatec/nephos-react/nph-date-picker';
import { NphField } from '@iatec/nephos-react/nph-field';
import { NphInput } from '@iatec/nephos-react/nph-input';
import { NphOption } from '@iatec/nephos-react/nph-option';
import { NphSelect } from '@iatec/nephos-react/nph-select';
import { NphSwitch } from '@iatec/nephos-react/nph-switch';
import { NphTextarea } from '@iatec/nephos-react/nph-textarea';
import { NphToggleGroup } from '@iatec/nephos-react/nph-toggle-group';
import { NphTogglebutton } from '@iatec/nephos-react/nph-togglebutton';
import { useMemo, type Dispatch, type RefObject, type SetStateAction } from 'react';
import { checkedOfEvent, valueOfEvent } from '../../core/events/event-value';
import { fillMessage } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import { NOTES_MAX, withKind, type TransactionForm, type TransactionFormField } from './finance-form';
import { CATEGORIES_OF, TRANSACTION_ACCOUNTS, TRANSACTION_KINDS, isTransactionAccount, isTransactionCategory, isTransactionKind } from './finance.model';
/** What every group of fields needs: the form being edited, how to change it and the error of a field once a save was tried. */
export interface FieldsProps {
  readonly form: TransactionForm;
  readonly update: (patch: Partial<TransactionForm>) => void;
  readonly message: (field: TransactionFormField) => string;
}
const pairStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 12rem), 1fr))', gap: 'var(--nph-space-stack)' } as const;
/** The kind of the entry. A single group lets the person press the checked button again; the kind stays, and the group shows it again. */
function KindField({ form, setForm }: { readonly form: TransactionForm; readonly setForm: Dispatch<SetStateAction<TransactionForm | undefined>> }) {
  const texts = useMessages().finance;
  const toggleValue = useMemo(() => [form.kind], [form.kind]);
  const change = (kind: string | undefined): void =>
    setForm((current) => {
      if (!current) return current;
      return kind !== undefined && isTransactionKind(kind) ? withKind(current, kind) : { ...current };
    });
  return (
    <NphField label={texts.panel.fields.kind}>
      <NphToggleGroup selection="single" label={texts.panel.fields.kind} value={toggleValue} onNphValueChange={(event) => change(event.detail.value[0])}>
        {TRANSACTION_KINDS.map((kind) => (
          <NphTogglebutton key={kind} {...{ value: kind }} text={texts.kinds[kind]} iconStart="none" />
        ))}
      </NphToggleGroup>
    </NphField>
  );
}
/** The description, the amount and the date. */
function MainFields({ form, update, message }: FieldsProps) {
  const messages = useMessages();
  const fields = messages.finance.panel.fields;
  return (
    <>
      <NphField required label={fields.description} error={message('description')}>
        <NphInput data-field="description" autoFocus placeholder={fields.descriptionPlaceholder} value={form.description} onInput={(event) => update({ description: valueOfEvent(event) })} />
      </NphField>
      <div style={pairStyle}>
        <NphField required label={fields.amount} help={fields.amountHelp} error={message('amount')}>
          <NphInput data-field="amount" prefixText="R$" value={form.amount} onInput={(event) => update({ amount: valueOfEvent(event) })} />
        </NphField>
        <NphField required label={fields.date} error={message('date')}>
          <NphDatePicker data-field="date" labels={messages.datePicker} value={form.date} onChange={(event) => update({ date: valueOfEvent(event) })} />
        </NphField>
      </div>
    </>
  );
}
/** The category, which follows the kind, and the account. */
function ClassificationFields({ form, update }: FieldsProps) {
  const texts = useMessages().finance;
  const fields = texts.panel.fields;
  return (
    <div style={pairStyle}>
      <NphField label={fields.category}>
        <NphSelect
          value={form.category}
          onChange={(event) => {
            const value = valueOfEvent(event);
            if (isTransactionCategory(value)) update({ category: value });
          }}
        >
          {CATEGORIES_OF[form.kind].map((category) => (
            <NphOption key={category} value={category}>
              {texts.categories[category]}
            </NphOption>
          ))}
        </NphSelect>
      </NphField>
      <NphField label={fields.account}>
        <NphSelect
          value={form.account}
          onChange={(event) => {
            const value = valueOfEvent(event);
            if (isTransactionAccount(value)) update({ account: value });
          }}
        >
          {TRANSACTION_ACCOUNTS.map((account) => (
            <NphOption key={account} value={account}>
              {texts.accounts[account]}
            </NphOption>
          ))}
        </NphSelect>
      </NphField>
    </div>
  );
}
/** The two switches, paid and recurring, and the notes with their counter. */
function DetailFields({ form, update, message }: FieldsProps) {
  const fields = useMessages().finance.panel.fields;
  return (
    <>
      <NphField label={fields.payment} help={fields.paidHelp}>
        <NphSwitch text={fields.paid} checked={form.paid} onChange={(event) => update({ paid: checkedOfEvent(event) })} />
      </NphField>
      <NphField label={fields.recurrence} help={fields.recurringHelp}>
        <NphSwitch text={fields.recurring} checked={form.recurring} onChange={(event) => update({ recurring: checkedOfEvent(event) })} />
      </NphField>
      <NphField label={fields.notes} error={message('notes')} counter={fillMessage(fields.notesCounter, { count: String(form.notes.length), max: String(NOTES_MAX) })}>
        <NphTextarea data-field="notes" value={form.notes} onInput={(event) => update({ notes: valueOfEvent(event) })} />
      </NphField>
    </>
  );
}
export interface TransactionFieldsProps extends FieldsProps {
  readonly bodyRef: RefObject<HTMLDivElement | null>;
  readonly setForm: Dispatch<SetStateAction<TransactionForm | undefined>>;
}
/** The body of the panel: all the fields in one column. The `ref` lets the panel focus the first field in error. */
export function TransactionFields({ bodyRef, setForm, ...fields }: TransactionFieldsProps) {
  return (
    <div ref={bodyRef} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nph-space-stack)' }}>
      <KindField form={fields.form} setForm={setForm} />
      <MainFields {...fields} />
      <ClassificationFields {...fields} />
      <DetailFields {...fields} />
    </div>
  );
}
