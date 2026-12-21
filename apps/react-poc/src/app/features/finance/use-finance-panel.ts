import type { NphEditPanelState } from '@iatec/nephos/nph-edit-panel';
import { useRef, useState } from 'react';
import type { FinanceMessages } from '../../core/messages/messages';
import type { FinanceSource } from './finance-data';
import { EMPTY_TRANSACTION_FORM, draftOf, formOf, type TransactionForm } from './finance-form';
import type { FinanceNotify } from './use-finance-notify';
/** The panel of one entry: open on a new entry or on one read again, with the state the page sets. */
export function useFinancePanel(source: FinanceSource) {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = useRef<string | null>(null);
  const [form, setForm] = useState<TransactionForm | undefined>();
  const [state, setState] = useState<NphEditPanelState>('rest');
  const [loadFailed, setLoadFailed] = useState(false);
  const [overdue, setOverdue] = useState(false);
  const editTarget = (id: string | null): void => {
    editing.current = id;
    setEditingId(id);
  };
  const openCreate = (): void => {
    editTarget(null);
    setForm({ ...EMPTY_TRANSACTION_FORM });
    setState('rest');
    setLoadFailed(false);
    setOverdue(false);
    setOpen(true);
  };
  const loadEntry = async (id: string): Promise<void> => {
    setForm(undefined);
    setLoadFailed(false);
    try {
      const transaction = await source.get(id);
      if (editing.current !== id) return;
      setForm(formOf(transaction));
      setOverdue(transaction.status === 'overdue');
    } catch {
      if (editing.current === id) setLoadFailed(true);
    }
  };
  const openEdit = (id: string): void => {
    editTarget(id);
    setState('rest');
    setOverdue(false);
    setOpen(true);
    void loadEntry(id);
  };
  const close = (): void => {
    setOpen(false);
    editTarget(null);
  };
  return { open, editingId, editing, form, state, setState, loadFailed, overdue, openCreate, loadEntry, openEdit, close };
}
/** The panel, as `useFinancePanel` gives it. */
export type FinancePanel = ReturnType<typeof useFinancePanel>;
/** Saves the entry of the panel: creates it, or updates the one being edited, then closes the panel, reads the page again and tells the person. */
export function useSaveTransaction(source: FinanceSource, panel: FinancePanel, refresh: () => void, notify: FinanceNotify, texts: FinanceMessages) {
  return async (form: TransactionForm): Promise<void> => {
    const id = panel.editing.current;
    panel.setState('saving');
    try {
      if (id === null) await source.create(draftOf(form));
      else await source.update(id, draftOf(form));
      panel.setState('rest');
      panel.close();
      refresh();
      notify(id === null ? texts.toasts.created : texts.toasts.updated, 'success');
    } catch {
      /* The fields stay as they are and the panel shows the error at the top of its body. */
      panel.setState('save-error');
    }
  };
}
