import { NphEditPanel } from '@iatec/nephos-react/nph-edit-panel';
import { NphEmptyAndLoadingStates } from '@iatec/nephos-react/nph-empty-and-loading-states';
import type { NphEditPanelState } from '@iatec/nephos/nph-edit-panel';
import { useRef, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { useHostEvent } from '../../core/events/use-host-event';
import { useMessages } from '../../core/messages/use-messages';
import { firstInvalid, sameForm, type TransactionForm } from './finance-form';
import { TransactionFields } from './transaction-fields';
import { useTransactionForm } from './use-transaction-form';
export interface TransactionPanelProps {
  readonly open: boolean;
  readonly editing: boolean;
  /** The form the page read; while it is `undefined` the panel loads. */
  readonly initial: TransactionForm | undefined;
  readonly state: NphEditPanelState;
  /** The entry could not be read: the body shows the error with Try again. */
  readonly loadFailed: boolean;
  /** The entry is overdue: the panel shows it beside the title. */
  readonly overdue: boolean;
  readonly onSave: (form: TransactionForm) => void;
  readonly onClose: () => void;
  readonly onRemove: () => void;
  readonly onRetry: () => void;
}
/** The state the panel shows: at rest when the read failed, loading until the fields exist, else the one the page sets. */
function panelStateOf(loadFailed: boolean, form: TransactionForm | undefined, state: NphEditPanelState): NphEditPanelState {
  if (loadFailed) return 'rest';
  return form === undefined ? 'loading' : state;
}
/** The body of the panel: the error with Try again when the read failed, the fields once they exist, nothing while loading. */
function PanelBody({ props, fields, bodyRef }: { readonly props: TransactionPanelProps; readonly fields: ReturnType<typeof useTransactionForm>; readonly bodyRef: RefObject<HTMLDivElement | null> }) {
  const texts = useMessages().finance;
  const retry = useHostEvent<HTMLElement>('nph-action', props.onRetry);
  if (props.loadFailed) return <NphEmptyAndLoadingStates state="error" errorText={texts.panel.loadError} retryLabel={texts.retry} ref={retry} />;
  if (!fields.form) return null;
  return <TransactionFields bodyRef={bodyRef} form={fields.form} setForm={fields.setForm} update={fields.update} message={fields.message} />;
}
/**
 * One entry in the block `nph-edit-panel`, over the table that stays in view. The page opens it, reads the entry, saves and sets the state;
 * this component holds the fields, tells the panel when they changed and shows each error after a save was tried.
 */
export function TransactionPanel(props: TransactionPanelProps) {
  const { open, editing, initial, state, loadFailed, overdue } = props;
  const texts = useMessages().finance;
  const t = texts.panel;
  const fields = useTransactionForm(initial, texts);
  const { form, errors } = fields;
  const body = useRef<HTMLDivElement>(null);
  /* A new entry is always something to save, so Save validates it; an entry read again is dirty only when a field changed, and Save without
   * changes closes the panel, as the block does. */
  const dirty = form !== undefined && initial !== undefined && (!editing || !sameForm(form, initial));
  /** Save validates on click and is never disabled: with an error the focus goes to the first field in error. */
  const onSave = (): void => {
    if (!form || !errors) return;
    flushSync(() => fields.setTried(true));
    const invalid = firstInvalid(errors);
    if (invalid === undefined) {
      props.onSave(form);
      return;
    }
    body.current?.querySelector<HTMLElement>(`[data-field="${invalid}"]`)?.focus();
  };
  return (
    <NphEditPanel
      open={open}
      state={panelStateOf(loadFailed, form, state)}
      heading={editing ? t.editHeading : t.createHeading}
      description={t.description}
      dirty={dirty}
      badgeText={overdue ? texts.statuses.overdue : ''}
      closeLabel={t.close}
      cancelLabel={t.cancel}
      saveLabel={editing ? t.saveEdit : t.saveCreate}
      tertiaryLabel={editing ? t.remove : ''}
      tertiaryDanger
      loadingLabel={t.loading}
      errorText={t.saveError}
      onNphSave={onSave}
      onNphClose={(event) => {
        /* The panel closes itself; the page only learns it, so the next open starts clean. */
        if (!event.defaultPrevented) props.onClose();
      }}
      onNphTertiary={props.onRemove}
    >
      <PanelBody props={props} fields={fields} bodyRef={body} />
    </NphEditPanel>
  );
}
