/**
 * The form of an order inside the dialog the controller opens: what it starts with, when it shows an error, what it sends to save, and how it
 * behaves while it saves and after. The opener is played by the spec: it gives the data and the `save`, and watches the result.
 */
import { ErrorHandler, signal, type WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NphDialogController, type NphDialogOverlay } from '@iatec/nephos-angular/dialog';
import type { NphDatePicker } from '@iatec/nephos/nph-date-picker';
import type { NphDialog } from '@iatec/nephos/nph-dialog';
import type { NphField } from '@iatec/nephos/nph-field';
import type { NphInput } from '@iatec/nephos/nph-input';
import type { NphSelect } from '@iatec/nephos/nph-select';
import { appConfig } from '../../../app.config';
import { messagesPtBr } from '../../../core/messages/messages.pt-BR';
import type { Order, OrderDraft } from '../order.model';
import { choose, clearPage, deferred, dialogGone, footerButtons, leave, openDialog, pickDate, typeInto } from '../orders-testing';
import { OrderFormDialog, type OrderFormDialogData } from './order-form-dialog';

const { form: texts } = messagesPtBr.orders;

const EXISTING: Order = { id: 'order-9', number: '#9', customer: 'Ada Lovelace', status: 'shipped', total: 975, createdAt: '2026-12-01' };
const SAVED: Order = { ...EXISTING, id: 'order-10', number: '#10' };
const VALID = { customer: '  New Customer ', status: 'paid', total: '12,5', createdAt: '2026-12-02' };

interface Opened {
  readonly dialog: NphDialog;
  readonly overlay: NphDialogOverlay<OrderFormDialogData, Order>;
  readonly saving: WritableSignal<boolean>;
  readonly save: ReturnType<typeof vi.fn<(draft: OrderDraft) => Promise<Order | undefined>>>;
}

async function open(options: { order?: Order; save?: (draft: OrderDraft) => Promise<Order | undefined>; errors?: ErrorHandler } = {}): Promise<Opened> {
  TestBed.configureTestingModule({ providers: [...appConfig.providers, ...(options.errors ? [{ provide: ErrorHandler, useValue: options.errors }] : [])] });
  const saving = signal(false);
  const save = vi.fn<(draft: OrderDraft) => Promise<Order | undefined>>(options.save ?? (() => Promise.resolve(SAVED)));
  const data: OrderFormDialogData = { ...(options.order && { order: options.order }), saving, save };
  const overlay = await TestBed.inject(NphDialogController).create<OrderFormDialogData, Order>({ component: OrderFormDialog, heading: 'Order', data });
  await overlay.present();
  return { dialog: await openDialog(), overlay, saving, save };
}

const inputs = (dialog: NphDialog): NphInput[] => Array.from(dialog.querySelectorAll<NphInput>('nph-input'));
const select = (dialog: NphDialog): NphSelect => dialog.querySelector('nph-select') as NphSelect;
const picker = (dialog: NphDialog): NphDatePicker => dialog.querySelector('nph-date-picker') as NphDatePicker;
const errors = (dialog: NphDialog): string[] => Array.from(dialog.querySelectorAll<NphField>('nph-field')).map((field) => field.error);

function fill(dialog: NphDialog, values: typeof VALID): void {
  typeInto(inputs(dialog)[0] as NphInput, values.customer);
  choose(select(dialog), values.status);
  typeInto(inputs(dialog)[1] as NphInput, values.total);
  pickDate(picker(dialog), values.createdAt);
}

/** Lets the form validate and Angular draw. */
const later = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => clearPage());

describe('the form of an order in the dialog', () => {
  describe('what it starts with', () => {
    it('is empty for a new order, with no error and no state badge', async () => {
      const { dialog } = await open();
      expect(inputs(dialog)[0]?.value).toBe('');
      expect(select(dialog).value).toBe('');
      expect(inputs(dialog)[1]?.value).toBe('');
      expect(picker(dialog).value).toBe('');
      expect(errors(dialog)).toEqual(['', '', '']);
      expect(picker(dialog).error).toBe('');
      expect(dialog.querySelector('app-order-status-badge')).toBeNull();
    });

    it('holds the order when it edits one, and shows its current state as a badge', async () => {
      const { dialog } = await open({ order: EXISTING });
      expect(inputs(dialog)[0]?.value).toBe('Ada Lovelace');
      expect(select(dialog).value).toBe('shipped');
      expect(inputs(dialog)[1]?.value).toBe('975');
      expect(picker(dialog).value).toBe('2026-12-01');
      expect(dialog.querySelector('app-order-status-badge')).not.toBeNull();
      expect(dialog.textContent).toContain(texts.statusLabel);
    });

    it('names its fields and options by the dictionary, and writes the currency before the total', async () => {
      const { dialog } = await open();
      const fields = Array.from(dialog.querySelectorAll<NphField>('nph-field'));
      expect(fields.map((field) => field.label)).toEqual([texts.customer, texts.status, texts.total]);
      expect(fields.every((field) => field.required)).toBe(true);
      expect(inputs(dialog)[1]?.prefixText).toBe(texts.totalPrefix);
      expect(select(dialog).placeholder).toBe(texts.statusPlaceholder);
      expect(Array.from(select(dialog).querySelectorAll('nph-option')).map((option) => option.textContent?.trim())).toEqual(Object.values(messagesPtBr.orders.statuses));
      expect(picker(dialog).label).toBe(texts.createdAt);
      expect(picker(dialog).labels).toEqual(messagesPtBr.datePicker);
    });

    it('has Cancel and Save in the footer, the secondary one first', async () => {
      const { dialog } = await open();
      const { cancel, save } = footerButtons(dialog);
      expect((cancel as unknown as { text: string }).text).toBe(texts.cancel);
      expect((save as unknown as { text: string }).text).toBe(texts.save);
    });
  });

  describe('when it shows an error', () => {
    it('says nothing until the person leaves the field, and then only for that field', async () => {
      const { dialog } = await open();
      leave(inputs(dialog)[0] as NphInput);
      await later();
      expect(errors(dialog)).toEqual([texts.customerRequired, '', '']);
    });

    it('says what is missing in every field when the person tries to save, and does not save', async () => {
      const { dialog, save } = await open();
      footerButtons(dialog).save.click();
      await vi.waitFor(() => expect(errors(dialog)).toEqual([texts.customerRequired, texts.statusRequired, texts.totalInvalid]));
      expect(picker(dialog).error).toBe(texts.createdAtRequired);
      expect(save).not.toHaveBeenCalled();
      expect(dialog.open).toBe(true);
    });

    it('takes away the error of a field once it is right', async () => {
      const { dialog } = await open();
      footerButtons(dialog).save.click();
      await vi.waitFor(() => expect(errors(dialog)[0]).toBe(texts.customerRequired));
      typeInto(inputs(dialog)[0] as NphInput, 'Ada');
      await vi.waitFor(() => expect(errors(dialog)[0]).toBe(''));
    });

    it('asks for at least three letters, spaces not counted', async () => {
      const { dialog, save } = await open();
      fill(dialog, { ...VALID, customer: ' ab  ' });
      footerButtons(dialog).save.click();
      await vi.waitFor(() => expect(errors(dialog)[0]).toBe(texts.customerShort));
      expect(save).not.toHaveBeenCalled();
    });

    it.each(['0', '-5', 'abc', '', '  '])('refuses the total "%s"', async (total) => {
      const { dialog, save } = await open();
      fill(dialog, { ...VALID, total });
      footerButtons(dialog).save.click();
      await vi.waitFor(() => expect(errors(dialog)[2]).toBe(texts.totalInvalid));
      expect(save).not.toHaveBeenCalled();
    });
  });

  describe('what it saves', () => {
    it.each([
      ['12,5', 12.5],
      ['1234.5', 1234.5],
      ['0,01', 0.01],
    ])('sends the draft with the name trimmed and the total "%s" as the number %d', async (total, expected) => {
      const { dialog, save } = await open();
      fill(dialog, { ...VALID, total });
      footerButtons(dialog).save.click();
      await dialogGone();
      expect(save).toHaveBeenCalledTimes(1);
      expect(save).toHaveBeenCalledWith({ customer: 'New Customer', status: 'paid', total: expected, createdAt: '2026-12-02' });
    });

    it('closes with the saved order and the role "saved"', async () => {
      const { dialog, overlay } = await open();
      fill(dialog, VALID);
      footerButtons(dialog).save.click();
      await expect(overlay.onDidDismiss()).resolves.toEqual({ data: SAVED, role: 'saved' });
      await dialogGone();
    });

    it('keeps the dialog open and the values when the save gives nothing, and leaves the person to try again', async () => {
      const { dialog, save, saving } = await open({ save: () => Promise.resolve(undefined) });
      fill(dialog, VALID);
      footerButtons(dialog).save.click();
      await vi.waitFor(() => expect(save).toHaveBeenCalledTimes(1));
      await later();
      expect(saving()).toBe(false);
      expect(dialog.open).toBe(true);
      expect(inputs(dialog)[0]?.value).toBe(VALID.customer);
      footerButtons(dialog).save.click();
      await vi.waitFor(() => expect(save).toHaveBeenCalledTimes(2));
    });
  });

  describe('while it saves', () => {
    it('sets the saving flag, loads Save, blocks Cancel and sends one request however many times Save is pressed', async () => {
      const answer = deferred<Order | undefined>();
      const { dialog, save, saving, overlay } = await open({ save: () => answer.promise });
      fill(dialog, VALID);
      footerButtons(dialog).save.click();
      await vi.waitFor(() => expect(saving()).toBe(true));
      footerButtons(dialog).save.click();
      footerButtons(dialog).save.click();
      await vi.waitFor(() => expect((footerButtons(dialog).save as unknown as { loading: boolean }).loading).toBe(true));
      expect((footerButtons(dialog).cancel as unknown as { disabled: boolean }).disabled).toBe(true);
      expect(save).toHaveBeenCalledTimes(1);
      answer.resolve(SAVED);
      await expect(overlay.onDidDismiss()).resolves.toMatchObject({ role: 'saved' });
      expect(saving()).toBe(false);
    });

    it('sends a rejection of the opener to the error handler, stops saving, and the dialog stays', async () => {
      const failure = new Error('offline');
      const handleError = vi.fn();
      const { dialog, saving } = await open({ save: () => Promise.reject(failure), errors: { handleError } });
      fill(dialog, VALID);
      footerButtons(dialog).save.click();
      await vi.waitFor(() => expect(handleError).toHaveBeenCalledWith(failure));
      expect(saving()).toBe(false);
      expect(dialog.open).toBe(true);
    });
  });

  describe('cancel', () => {
    it('closes with no data and no save', async () => {
      const { dialog, save, overlay } = await open();
      fill(dialog, VALID);
      footerButtons(dialog).cancel.click();
      await expect(overlay.onDidDismiss()).resolves.toEqual({ role: 'close' });
      expect(save).not.toHaveBeenCalled();
    });
  });
});
