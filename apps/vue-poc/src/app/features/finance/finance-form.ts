import type { FinanceMessages } from '../../core/messages/messages';
import { FINANCE_TODAY } from './finance-data';
import { CATEGORIES_OF, type Transaction, type TransactionAccount, type TransactionCategory, type TransactionDraft, type TransactionKind } from './finance.model';

/** The longest note the panel takes. */
export const NOTES_MAX = 200;

/** What the fields of the panel hold. The amount is the text the person types, `1.234,56` or `1234.56`. */
export interface TransactionForm {
  readonly kind: TransactionKind;
  readonly description: string;
  readonly amount: string;
  readonly category: TransactionCategory;
  readonly account: TransactionAccount;
  readonly date: string;
  readonly paid: boolean;
  readonly recurring: boolean;
  readonly notes: string;
}

export type TransactionFormField = 'description' | 'amount' | 'date' | 'notes';

/** A new entry: an expense of today, not paid yet. */
export const EMPTY_TRANSACTION_FORM: TransactionForm = {
  kind: 'expense',
  description: '',
  amount: '',
  category: 'other',
  account: 'checking',
  date: FINANCE_TODAY,
  paid: false,
  recurring: false,
  notes: '',
};

const amountText = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false });

export function formOf(transaction: Transaction): TransactionForm {
  return {
    kind: transaction.kind,
    description: transaction.description,
    amount: amountText.format(transaction.amount),
    category: transaction.category,
    account: transaction.account,
    date: transaction.date,
    paid: transaction.paid,
    recurring: transaction.recurring,
    notes: transaction.notes,
  };
}

/** The amount the person typed, as a number: the comma is the decimal mark of the audience, the dot of a thousand is ignored. */
export function parseAmount(text: string): number {
  const clean = text.trim().replace(/\s/g, '');
  const normalized = clean.includes(',') ? clean.replace(/\./g, '').replace(',', '.') : clean;
  return /^\d+(\.\d{1,2})?$/.test(normalized) ? Number(normalized) : Number.NaN;
}

/** The kind decides the categories: changing it keeps the category when the new kind has it, and takes the first one otherwise. */
export function withKind(form: TransactionForm, kind: TransactionKind): TransactionForm {
  const categories = CATEGORIES_OF[kind];
  return { ...form, kind, category: categories.includes(form.category) ? form.category : (categories[0] ?? 'other') };
}

/** The error of each field, empty when the field is right. */
export function errorsOf(form: TransactionForm, texts: FinanceMessages): Readonly<Record<TransactionFormField, string>> {
  const { errors } = texts.panel;
  const amount = parseAmount(form.amount);
  return {
    description: form.description.trim() === '' ? errors.descriptionRequired : '',
    amount: Number.isFinite(amount) && amount > 0 ? '' : errors.amountInvalid,
    date: form.date === '' ? errors.dateRequired : '',
    notes: form.notes.length > NOTES_MAX ? errors.notesLong : '',
  };
}

/** The first field with an error, in the order of the panel, for the focus after a failed save. */
export function firstInvalid(errors: Readonly<Record<TransactionFormField, string>>): TransactionFormField | undefined {
  return (['description', 'amount', 'date', 'notes'] as const).find((field) => errors[field] !== '');
}

export function draftOf(form: TransactionForm): TransactionDraft {
  return {
    kind: form.kind,
    description: form.description.trim(),
    amount: parseAmount(form.amount),
    category: form.category,
    account: form.account,
    date: form.date,
    paid: form.paid,
    recurring: form.recurring,
    notes: form.notes.trim(),
  };
}

const FORM_KEYS = ['kind', 'description', 'amount', 'category', 'account', 'date', 'paid', 'recurring', 'notes'] as const satisfies readonly (keyof TransactionForm)[];

export const sameForm = (a: TransactionForm, b: TransactionForm): boolean => FORM_KEYS.every((key) => a[key] === b[key]);
