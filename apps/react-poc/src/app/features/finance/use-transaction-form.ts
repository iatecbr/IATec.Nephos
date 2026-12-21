import { useMemo, useState } from 'react';
import type { FinanceMessages } from '../../core/messages/messages';
import { errorsOf, type TransactionForm, type TransactionFormField } from './finance-form';
/**
 * The fields of the panel and the errors they show after a save was tried. A new entry read by the page replaces the fields: the panel opened
 * on another entry, or the read answered. It is derived while rendering, not copied by an effect.
 */
export function useTransactionForm(initial: TransactionForm | undefined, texts: FinanceMessages) {
  const [form, setForm] = useState<TransactionForm | undefined>(initial);
  const [tried, setTried] = useState(false);
  const [seen, setSeen] = useState(initial);
  if (seen !== initial) {
    setSeen(initial);
    setForm(initial);
    setTried(false);
  }
  const errors = useMemo(() => (form ? errorsOf(form, texts) : undefined), [form, texts]);
  const message = (field: TransactionFormField): string => (tried && errors ? errors[field] : '');
  const update = (patch: Partial<TransactionForm>): void => setForm((current) => (current ? { ...current, ...patch } : current));
  return { form, setForm, setTried, errors, message, update };
}
