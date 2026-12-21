/**
 * The panel of an entry, the block `nph-edit-panel`: the fields, the kind that decides the categories, the errors that show only after a save
 * was tried, the focus on the first wrong field, the dirty state, and the states the page sets (loading, saving, error).
 */
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import type { NphEditPanel } from '@iatec/nephos/nph-edit-panel';
import type { NphField } from '@iatec/nephos/nph-field';
import type { NphSelect } from '@iatec/nephos/nph-select';
import type { NphToggleGroup } from '@iatec/nephos/nph-toggle-group';
import { appConfig } from '../../app.config';
import { fillMessage } from '../../core/messages/messages';
import { messagesPtBr } from '../../core/messages/messages.pt-BR';
import { choose, hasFocus, pickDate, typeInto } from '../orders/orders-testing';
import { CATEGORIES_OF } from './finance.model';
import { EMPTY_TRANSACTION_FORM, NOTES_MAX, type TransactionForm } from './finance-form';
import { TransactionPanel } from './transaction-panel';

const texts = messagesPtBr.finance;
const t = texts.panel;
const READ: TransactionForm = { ...EMPTY_TRANSACTION_FORM, kind: 'income', category: 'sales', description: 'Fees', amount: '100,00', date: '2026-12-01' };

type Fixture = ComponentFixture<TransactionPanel>;
async function render(inputs: Record<string, unknown> = {}): Promise<Fixture> {
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const fixture = TestBed.createComponent(TransactionPanel);
  const values = { open: true, editing: false, initial: { ...EMPTY_TRANSACTION_FORM }, ...inputs };
  for (const [name, value] of Object.entries(values)) fixture.componentRef.setInput(name, value);
  await fixture.whenStable();
  return fixture;
}
const root = (fixture: Fixture): HTMLElement => fixture.nativeElement as HTMLElement;
const panel = (fixture: Fixture): NphEditPanel => root(fixture).querySelector('nph-edit-panel') as NphEditPanel;
const field = (fixture: Fixture, label: string): NphField => {
  const found = Array.from(root(fixture).querySelectorAll<NphField>('nph-field')).find((candidate) => candidate.label === label);
  if (!found) throw new Error(`no field named ${label}`);
  return found;
};
const dataField = (fixture: Fixture, name: string): HTMLElement => root(fixture).querySelector(`[data-field="${name}"]`) as HTMLElement;
const group = (fixture: Fixture): NphToggleGroup => root(fixture).querySelector('nph-toggle-group') as NphToggleGroup;
const selects = (fixture: Fixture): NphSelect[] => Array.from(root(fixture).querySelectorAll<NphSelect>('nph-select'));
const save = (fixture: Fixture): void => {
  panel(fixture).dispatchEvent(new CustomEvent('nph-save', { bubbles: true }));
};
function collect<T>(output: { subscribe(next: (value: T) => void): unknown }): T[] {
  const values: T[] = [];
  output.subscribe((value) => values.push(value));
  return values;
}
async function fillIn(fixture: Fixture): Promise<void> {
  typeInto(dataField(fixture, 'description'), 'Coffee');
  typeInto(dataField(fixture, 'amount'), '12,50');
  await fixture.whenStable();
}

describe('the panel of an entry', () => {
  it('names the panel by the dictionary, for a new entry and for an edit, and only an edit offers to remove', async () => {
    const created = await render();
    expect([panel(created).heading, panel(created).description, panel(created).saveLabel, panel(created).tertiaryLabel]).toEqual([t.createHeading, t.description, t.saveCreate, '']);
    expect([panel(created).closeLabel, panel(created).cancelLabel, panel(created).loadingLabel, panel(created).errorText]).toEqual([t.close, t.cancel, t.loading, t.saveError]);
    TestBed.resetTestingModule();
    const edited = await render({ editing: true, initial: READ });
    expect([panel(edited).heading, panel(edited).saveLabel, panel(edited).tertiaryLabel, panel(edited).tertiaryDanger]).toEqual([t.editHeading, t.saveEdit, t.remove, true]);
  });
  it('shows an overdue entry as a badge beside the title', async () => {
    const fixture = await render({ editing: true, initial: READ, overdue: true });
    expect(panel(fixture).badgeText).toBe(texts.statuses.overdue);
    fixture.componentRef.setInput('overdue', false);
    await fixture.whenStable();
    expect(panel(fixture).badgeText).toBe('');
  });
  it('draws the fields with their labels, the required ones marked, and the values of the form', async () => {
    const fixture = await render({ initial: READ });
    expect(Array.from(root(fixture).querySelectorAll<NphField>('nph-field')).map((item) => [item.label, item.required])).toEqual([
      [t.fields.kind, false],
      [t.fields.description, true],
      [t.fields.amount, true],
      [t.fields.date, true],
      [t.fields.category, false],
      [t.fields.account, false],
      [t.fields.payment, false],
      [t.fields.recurrence, false],
      [t.fields.notes, false],
    ]);
    expect(group(fixture).value).toEqual(['income']);
    expect((dataField(fixture, 'description') as unknown as { value: string }).value).toBe('Fees');
    expect((dataField(fixture, 'amount') as unknown as { value: string }).value).toBe('100,00');
    expect((dataField(fixture, 'date') as unknown as { value: string }).value).toBe('2026-12-01');
    expect(field(fixture, t.fields.amount).help).toBe(t.fields.amountHelp);
    expect(field(fixture, t.fields.payment).help).toBe(t.fields.paidHelp);
    expect(field(fixture, t.fields.notes).counter).toBe(fillMessage(t.fields.notesCounter, { count: '0', max: String(NOTES_MAX) }));
  });
  it('offers the categories of the kind, and changes them with the kind', async () => {
    const fixture = await render({ initial: READ });
    const names = (): (string | null)[] => Array.from((selects(fixture)[0] as NphSelect).querySelectorAll('nph-option')).map((option) => option.getAttribute('value'));
    expect(names()).toEqual([...CATEGORIES_OF.income]);
    group(fixture).dispatchEvent(new CustomEvent('nph-value-change', { detail: { value: ['expense'] }, bubbles: true }));
    await fixture.whenStable();
    expect(names()).toEqual([...CATEGORIES_OF.expense]);
    expect(group(fixture).value).toEqual(['expense']);
    expect((selects(fixture)[0] as NphSelect).value).toBe(CATEGORIES_OF.expense[0]);
  });
  it('keeps the kind when the person presses the checked button again', async () => {
    const fixture = await render({ initial: READ });
    group(fixture).dispatchEvent(new CustomEvent('nph-value-change', { detail: { value: [] }, bubbles: true }));
    await fixture.whenStable();
    expect(group(fixture).value).toEqual(['income']);
  });
  it('shows no error before a save was tried, and then every error at once, with the focus on the first wrong field', async () => {
    const fixture = await render();
    const saved = collect(fixture.componentInstance.save);
    expect(Array.from(root(fixture).querySelectorAll<NphField>('nph-field')).map((item) => item.error)).toEqual(Array.from({ length: 9 }, () => ''));
    save(fixture);
    await fixture.whenStable();
    await vi.waitFor(() => expect(field(fixture, t.fields.description).error).toBe(t.errors.descriptionRequired));
    expect(field(fixture, t.fields.amount).error).toBe(t.errors.amountInvalid);
    expect(saved).toEqual([]);
    await vi.waitFor(() => expect(hasFocus(dataField(fixture, 'description'))).toBe(true));
    typeInto(dataField(fixture, 'description'), 'Coffee');
    await fixture.whenStable();
    expect(field(fixture, t.fields.description).error).toBe('');
    save(fixture);
    await vi.waitFor(() => expect(hasFocus(dataField(fixture, 'amount'))).toBe(true));
  });
  it('says the note is too long, and counts it', async () => {
    const fixture = await render();
    await fillIn(fixture);
    typeInto(dataField(fixture, 'notes'), 'x'.repeat(NOTES_MAX + 1));
    await fixture.whenStable();
    expect(field(fixture, t.fields.notes).counter).toBe(fillMessage(t.fields.notesCounter, { count: String(NOTES_MAX + 1), max: String(NOTES_MAX) }));
    save(fixture);
    await fixture.whenStable();
    expect(field(fixture, t.fields.notes).error).toBe(t.errors.notesLong);
  });
  it('sends the form it holds when every field is right, with what the person changed', async () => {
    const fixture = await render();
    const saved = collect(fixture.componentInstance.save);
    await fillIn(fixture);
    pickDate(dataField(fixture, 'date') as never, '2026-12-03');
    choose(selects(fixture)[1] as NphSelect, 'card');
    const [paid, recurring] = Array.from(root(fixture).querySelectorAll<HTMLElement & { checked: boolean }>('nph-switch'));
    (paid as { checked: boolean }).checked = true;
    paid?.dispatchEvent(new Event('change', { bubbles: true }));
    (recurring as { checked: boolean }).checked = true;
    recurring?.dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();
    save(fixture);
    expect(saved).toEqual([{ ...EMPTY_TRANSACTION_FORM, description: 'Coffee', amount: '12,50', date: '2026-12-03', account: 'card', paid: true, recurring: true }]);
  });
  it('is always dirty for a new entry, and for an edit only when a field changed', async () => {
    const created = await render();
    expect(panel(created).dirty).toBe(true);
    TestBed.resetTestingModule();
    const edited = await render({ editing: true, initial: READ });
    expect(panel(edited).dirty).toBe(false);
    typeInto(dataField(edited, 'description'), 'Other fees');
    await edited.whenStable();
    expect(panel(edited).dirty).toBe(true);
    typeInto(dataField(edited, 'description'), 'Fees');
    await edited.whenStable();
    expect(panel(edited).dirty).toBe(false);
  });
  it('loads while the page reads the entry, and takes the fields when the read answers', async () => {
    const fixture = await render({ editing: true, initial: undefined });
    expect(panel(fixture).state).toBe('loading');
    expect(root(fixture).querySelector('nph-field')).toBeNull();
    fixture.componentRef.setInput('initial', READ);
    await fixture.whenStable();
    expect(panel(fixture).state).toBe('rest');
    expect((dataField(fixture, 'description') as unknown as { value: string }).value).toBe('Fees');
  });
  it('passes the state of the page to the panel, saving and save error', async () => {
    const fixture = await render({ state: 'saving' });
    expect(panel(fixture).state).toBe('saving');
    fixture.componentRef.setInput('state', 'save-error');
    await fixture.whenStable();
    expect(panel(fixture).state).toBe('save-error');
  });
  it('shows the load error in the body with Try again, and asks the page to read again', async () => {
    const fixture = await render({ editing: true, initial: undefined, loadFailed: true });
    expect(panel(fixture).state).toBe('rest');
    const failure = root(fixture).querySelector('nph-empty-and-loading-states') as unknown as { state: string; errorText: string; retryLabel: string };
    expect([failure.state, failure.errorText, failure.retryLabel]).toEqual(['error', t.loadError, texts.retry]);
    expect(root(fixture).querySelector('nph-field')).toBeNull();
    const retries = collect(fixture.componentInstance.retry);
    root(fixture).querySelector('nph-empty-and-loading-states')?.dispatchEvent(new CustomEvent('nph-action', { detail: {}, bubbles: true }));
    expect(retries).toHaveLength(1);
  });
  it('tells the page when the panel closes by itself, and when the person asks to remove the entry', async () => {
    const fixture = await render({ editing: true, initial: READ });
    const closed = collect(fixture.componentInstance.close);
    const removed = collect(fixture.componentInstance.remove);
    panel(fixture).dispatchEvent(new CustomEvent('nph-close', { detail: { source: 'escape' }, bubbles: true, cancelable: true }));
    expect(closed).toHaveLength(1);
    const kept = new CustomEvent('nph-close', { detail: { source: 'escape' }, bubbles: true, cancelable: true });
    kept.preventDefault();
    panel(fixture).dispatchEvent(kept);
    expect(closed).toHaveLength(1);
    panel(fixture).dispatchEvent(new CustomEvent('nph-tertiary', { bubbles: true }));
    expect(removed).toHaveLength(1);
  });
  it('starts the fields over when the page gives another entry, with no error left from the one before', async () => {
    const fixture = await render();
    save(fixture);
    await fixture.whenStable();
    expect(field(fixture, t.fields.description).error).toBe(t.errors.descriptionRequired);
    fixture.componentRef.setInput('initial', { ...EMPTY_TRANSACTION_FORM });
    await fixture.whenStable();
    expect(field(fixture, t.fields.description).error).toBe('');
  });
});
