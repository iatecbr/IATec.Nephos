import type { FinanceMessages } from '../../core/messages/messages';
import { fillMessage } from '../../core/messages/messages';
import type { FinanceSource } from './finance-data';
import { draftOf, formOf } from './finance-form';
import type { Transaction } from './finance.model';
import type { FinanceNotify } from './use-finance-notify';
import type { FinanceQuery } from './use-finance-query';
/** The actions of a row and of the selection: remove with undo, duplicate and mark as paid. Each one tells the person how it went. */
export function useFinanceActions(source: FinanceSource, query: FinanceQuery, notify: FinanceNotify, texts: FinanceMessages) {
  const { refresh, selected, setSelected } = query;
  const remove = async (id: string): Promise<void> => {
    try {
      const removed: Transaction = await source.remove(id);
      setSelected((keys) => keys.filter((key) => key !== id));
      refresh();
      notify(fillMessage(texts.toasts.removed, { description: removed.description }), 'success', async () => {
        await source.restore(removed);
        refresh();
        notify(texts.toasts.restored, 'info');
      });
    } catch {
      notify(texts.toasts.failed, 'error');
    }
  };
  const duplicate = async (id: string): Promise<void> => {
    try {
      const original = await source.get(id);
      await source.create(draftOf({ ...formOf(original), paid: false }));
      refresh();
      notify(texts.toasts.duplicated, 'success');
    } catch {
      notify(texts.toasts.failed, 'error');
    }
  };
  const markSelectedPaid = async (): Promise<void> => {
    if (selected.length === 0) return;
    try {
      const changed = await source.markPaid(selected);
      setSelected([]);
      refresh();
      notify(changed === 0 ? texts.toasts.nothingToPay : fillMessage(texts.toasts.markedPaid, { count: String(changed) }), changed === 0 ? 'info' : 'success');
    } catch {
      notify(texts.toasts.failed, 'error');
    }
  };
  return { remove, duplicate, markSelectedPaid };
}
