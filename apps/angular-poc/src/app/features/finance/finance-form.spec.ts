/** The pure form of the finance panel: what an entry becomes in the fields, how the amount is read, which field is wrong and in what order. */
import { messagesPtBr } from '../../core/messages/messages.pt-BR';
import { FINANCE_TODAY } from './finance-data';
import { draftOf, EMPTY_TRANSACTION_FORM, errorsOf, firstInvalid, formOf, NOTES_MAX, parseAmount, sameForm, withKind, type TransactionForm } from './finance-form';
import type { Transaction } from './finance.model';

const texts = messagesPtBr.finance;
const FILLED: TransactionForm = { ...EMPTY_TRANSACTION_FORM, description: 'Rent', amount: '8.200,50', date: '2026-12-05' };
const ENTRY: Transaction = {
  id: 't1',
  kind: 'income',
  description: 'Fees',
  amount: 1234.5,
  category: 'sales',
  account: 'card',
  date: '2026-11-05',
  paid: true,
  recurring: true,
  notes: 'note',
  status: 'paid',
};

describe('the form of an entry', () => {
  it('starts as an expense of today that is not paid', () => {
    expect(EMPTY_TRANSACTION_FORM).toMatchObject({ kind: 'expense', date: FINANCE_TODAY, paid: false, recurring: false, description: '', amount: '' });
  });
  it('writes an entry into the fields, with the amount as the text of the audience', () => {
    expect(formOf(ENTRY)).toEqual({
      kind: 'income',
      description: 'Fees',
      amount: '1234,50',
      category: 'sales',
      account: 'card',
      date: '2026-11-05',
      paid: true,
      recurring: true,
      notes: 'note',
    });
  });
  it('reads the amount with a comma as the decimal mark and a dot as the thousand, and refuses what is not a number', () => {
    expect(parseAmount('1.250,90')).toBe(1250.9);
    expect(parseAmount('1250.9')).toBe(1250.9);
    expect(parseAmount(' 10 ')).toBe(10);
    expect(parseAmount('')).toBeNaN();
    expect(parseAmount('abc')).toBeNaN();
    expect(parseAmount('1,234')).toBeNaN();
  });
  it('keeps the category when the new kind has it and takes the first one of the kind otherwise', () => {
    expect(withKind({ ...FILLED, category: 'sales' }, 'income').category).toBe('sales');
    const toIncome = withKind({ ...FILLED, category: 'payroll' }, 'income');
    expect([toIncome.kind, toIncome.category]).toEqual(['income', 'sales']);
    expect(withKind({ ...FILLED, kind: 'income', category: 'sales' }, 'expense').category).not.toBe('sales');
  });
  it('has no error in a filled form', () => {
    expect(errorsOf(FILLED, texts)).toEqual({ description: '', amount: '', date: '', notes: '' });
    expect(firstInvalid(errorsOf(FILLED, texts))).toBeUndefined();
  });
  it('names the error of each wrong field with the words of the dictionary', () => {
    const errors = errorsOf({ ...EMPTY_TRANSACTION_FORM, date: '', notes: 'x'.repeat(NOTES_MAX + 1) }, texts);
    expect(errors).toEqual({
      description: texts.panel.errors.descriptionRequired,
      amount: texts.panel.errors.amountInvalid,
      date: texts.panel.errors.dateRequired,
      notes: texts.panel.errors.notesLong,
    });
    expect(errorsOf({ ...FILLED, amount: '0' }, texts).amount).toBe(texts.panel.errors.amountInvalid);
    expect(errorsOf({ ...FILLED, description: '   ' }, texts).description).toBe(texts.panel.errors.descriptionRequired);
  });
  it('points at the first wrong field in the order of the panel', () => {
    expect(firstInvalid(errorsOf(EMPTY_TRANSACTION_FORM, texts))).toBe('description');
    expect(firstInvalid(errorsOf({ ...FILLED, amount: '' }, texts))).toBe('amount');
    expect(firstInvalid(errorsOf({ ...FILLED, date: '' }, texts))).toBe('date');
    expect(firstInvalid(errorsOf({ ...FILLED, notes: 'x'.repeat(NOTES_MAX + 1) }, texts))).toBe('notes');
  });
  it('makes the draft the data takes: trimmed texts and the amount as a number', () => {
    expect(draftOf({ ...FILLED, description: '  Rent ', notes: ' n ' })).toEqual({
      kind: 'expense',
      description: 'Rent',
      amount: 8200.5,
      category: 'other',
      account: 'checking',
      date: '2026-12-05',
      paid: false,
      recurring: false,
      notes: 'n',
    });
  });
  it('tells a form that changed from one that did not', () => {
    expect(sameForm(FILLED, { ...FILLED })).toBe(true);
    expect(sameForm(FILLED, { ...FILLED, paid: true })).toBe(false);
    expect(sameForm(formOf(ENTRY), formOf({ ...ENTRY }))).toBe(true);
  });
});
