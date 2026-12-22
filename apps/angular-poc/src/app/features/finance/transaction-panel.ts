import { afterNextRender, ChangeDetectionStrategy, Component, computed, ElementRef, inject, Injector, input, linkedSignal, output } from '@angular/core';
import { NphDatePickerComponent } from '@iatec/nephos-angular/nph-date-picker';
import { NphEditPanelComponent } from '@iatec/nephos-angular/nph-edit-panel';
import { NphEmptyAndLoadingStatesComponent } from '@iatec/nephos-angular/nph-empty-and-loading-states';
import { NphFieldComponent } from '@iatec/nephos-angular/nph-field';
import { NphInputComponent } from '@iatec/nephos-angular/nph-input';
import { NphOptionComponent } from '@iatec/nephos-angular/nph-option';
import { NphSelectComponent } from '@iatec/nephos-angular/nph-select';
import { NphSwitchComponent } from '@iatec/nephos-angular/nph-switch';
import { NphTextareaComponent } from '@iatec/nephos-angular/nph-textarea';
import { NphToggleGroupComponent } from '@iatec/nephos-angular/nph-toggle-group';
import { NphTogglebuttonComponent } from '@iatec/nephos-angular/nph-togglebutton';
import type { NphEditPanelCloseDetail, NphEditPanelState } from '@iatec/nephos/nph-edit-panel';
import { fillMessage, injectMessages } from '../../core/messages/messages';
import { checkedOfEvent, valueOfEvent } from '../../shared/forms/event-target';
import {
  CATEGORIES_OF,
  isTransactionAccount,
  isTransactionCategory,
  isTransactionKind,
  TRANSACTION_ACCOUNTS,
  TRANSACTION_KINDS,
} from './finance.model';
import { errorsOf, firstInvalid, NOTES_MAX, sameForm, withKind, type TransactionForm, type TransactionFormField } from './finance-form';


/**
 * One entry in the block `nph-edit-panel`, over the table that stays in view. The page opens it, reads the entry, saves and sets the state;
 * this component holds the fields, tells the panel when they changed and shows each error after a save was tried. The page gives the form it
 * read as `initial`; while it is `undefined` the panel loads.
 */
@Component({
  selector: 'app-transaction-panel',
  imports: [
    NphDatePickerComponent,
    NphEditPanelComponent,
    NphEmptyAndLoadingStatesComponent,
    NphFieldComponent,
    NphInputComponent,
    NphOptionComponent,
    NphSelectComponent,
    NphSwitchComponent,
    NphTextareaComponent,
    NphToggleGroupComponent,
    NphTogglebuttonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-edit-panel
      tertiaryDanger
      [open]="open()"
      [state]="panelState()"
      [heading]="editing() ? texts.editHeading : texts.createHeading"
      [description]="texts.description"
      [dirty]="dirty()"
      [badgeText]="overdue() ? messages.finance.statuses.overdue : ''"
      [closeLabel]="texts.close"
      [cancelLabel]="texts.cancel"
      [saveLabel]="editing() ? texts.saveEdit : texts.saveCreate"
      [tertiaryLabel]="editing() ? texts.remove : ''"
      [loadingLabel]="texts.loading"
      [errorText]="texts.saveError"
      (nphSave)="onSave()"
      (nphClose)="onClose($event)"
      (nphTertiary)="remove.emit()"
    >
      @if (loadFailed()) {
        <nph-empty-and-loading-states state="error" [errorText]="texts.loadError" [retryLabel]="messages.finance.retry" (nph-action)="retry.emit()" />
      } @else if (form(); as current) {
        <div class="body">
          <nph-field [label]="texts.fields.kind">
            <nph-toggle-group selection="single" [label]="texts.fields.kind" [value]="kindValue()" (nphValueChange)="setKind($event.detail.value)">
              @for (kind of kinds; track kind) {
                <nph-togglebutton [attr.value]="kind" [text]="messages.finance.kinds[kind]" iconStart="none" />
              }
            </nph-toggle-group>
          </nph-field>
          <nph-field required [label]="texts.fields.description" [error]="message('description')">
            <nph-input
              data-field="description"
              autofocus
              [placeholder]="texts.fields.descriptionPlaceholder"
              [value]="current.description"
              (input)="update({ description: valueOf($event) })"
            />
          </nph-field>
          <div class="row">
            <nph-field required [label]="texts.fields.amount" [help]="texts.fields.amountHelp" [error]="message('amount')">
              <nph-input data-field="amount" prefixText="R$" [value]="current.amount" (input)="update({ amount: valueOf($event) })" />
            </nph-field>
            <nph-field required [label]="texts.fields.date" [error]="message('date')">
              <nph-date-picker data-field="date" [labels]="messages.datePicker" [value]="current.date" (change)="update({ date: valueOf($event) })" />
            </nph-field>
          </div>
          <div class="row">
            <nph-field [label]="texts.fields.category">
              <nph-select [value]="current.category" (change)="setCategory($event)">
                @for (category of categories(); track category) {
                  <nph-option [attr.value]="category">{{ messages.finance.categories[category] }}</nph-option>
                }
              </nph-select>
            </nph-field>
            <nph-field [label]="texts.fields.account">
              <nph-select [value]="current.account" (change)="setAccount($event)">
                @for (account of accounts; track account) {
                  <nph-option [attr.value]="account">{{ messages.finance.accounts[account] }}</nph-option>
                }
              </nph-select>
            </nph-field>
          </div>
          <nph-field [label]="texts.fields.payment" [help]="texts.fields.paidHelp">
            <nph-switch [text]="texts.fields.paid" [checked]="current.paid" (change)="update({ paid: checkedOf($event) })" />
          </nph-field>
          <nph-field [label]="texts.fields.recurrence" [help]="texts.fields.recurringHelp">
            <nph-switch [text]="texts.fields.recurring" [checked]="current.recurring" (change)="update({ recurring: checkedOf($event) })" />
          </nph-field>
          <nph-field [label]="texts.fields.notes" [error]="message('notes')" [counter]="notesCounter()">
            <nph-textarea data-field="notes" [value]="current.notes" (input)="update({ notes: valueOf($event) })" />
          </nph-field>
        </div>
      }
    </nph-edit-panel>
  `,
  styles: `
    :host {
      display: contents;
    }
    .body {
      display: flex;
      flex-direction: column;
      gap: var(--nph-space-stack);
    }
    /* Two short fields side by side while they fit, one below the other on a narrow panel. */
    .row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
      gap: var(--nph-space-stack);
    }
  `,
})
export class TransactionPanel {
  readonly open = input(false);
  readonly editing = input(false);
  /** The form the page read, or `undefined` while it reads: the panel loads. */
  readonly initial = input<TransactionForm | undefined>(undefined);
  readonly state = input<NphEditPanelState>('rest');
  /** The entry could not be read: the body shows the error with Try again. */
  readonly loadFailed = input(false);
  /** The entry is overdue: the panel shows it beside the title. */
  readonly overdue = input(false);
  readonly save = output<TransactionForm>();
  readonly close = output();
  readonly remove = output();
  readonly retry = output();
  protected readonly messages = injectMessages();
  protected readonly texts = this.messages.finance.panel;
  protected readonly kinds = TRANSACTION_KINDS;
  protected readonly accounts = TRANSACTION_ACCOUNTS;
  protected readonly valueOf = valueOfEvent;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  /* A new entry read by the page replaces the fields: the panel opened on another entry, or the read answered. */
  protected readonly form = linkedSignal({ source: this.initial, computation: (initial): TransactionForm | undefined => initial });
  private readonly tried = linkedSignal({ source: this.initial, computation: () => false });
  private readonly errors = computed(() => {
    const current = this.form();
    return current ? errorsOf(current, this.messages.finance) : undefined;
  });
  /* A new entry is always something to save, so Save validates it; an entry read again is dirty only when a field changed, and Save without
   * changes closes the panel, as the block does. */
  protected readonly dirty = computed(() => {
    const current = this.form();
    const initial = this.initial();
    return current !== undefined && initial !== undefined && (!this.editing() || !sameForm(current, initial));
  });
  protected readonly panelState = computed<NphEditPanelState>(() => {
    if (this.loadFailed()) return 'rest';
    return this.form() === undefined ? 'loading' : this.state();
  });
  /** The group keeps the identity of its value, so the element is written only when the kind changes. */
  protected readonly kindValue = computed(() => {
    const kind = this.form()?.kind;
    return kind === undefined ? [] : [kind];
  });
  protected readonly categories = computed(() => CATEGORIES_OF[this.form()?.kind ?? 'income']);
  protected readonly notesCounter = computed(() =>
    fillMessage(this.texts.fields.notesCounter, { count: String(this.form()?.notes.length ?? 0), max: String(NOTES_MAX) }),
  );
  protected message(field: TransactionFormField): string {
    const errors = this.errors();
    return this.tried() && errors ? errors[field] : '';
  }
  protected readonly checkedOf = checkedOfEvent;
  protected update(patch: Partial<TransactionForm>): void {
    this.form.update((current) => (current ? { ...current, ...patch } : current));
  }
  protected setKind(value: readonly string[]): void {
    const kind = value[0];
    /* A single group lets the person press the checked button again; the kind stays, and the group shows it again. */
    this.form.update((current) => {
      if (!current) return current;
      return kind !== undefined && isTransactionKind(kind) ? withKind(current, kind) : { ...current };
    });
  }
  protected setCategory(event: Event): void {
    const value = valueOfEvent(event);
    if (isTransactionCategory(value)) this.update({ category: value });
  }
  protected setAccount(event: Event): void {
    const value = valueOfEvent(event);
    if (isTransactionAccount(value)) this.update({ account: value });
  }
  /** Save validates on click and is never disabled: with an error the focus goes to the first field in error. */
  protected onSave(): void {
    const current = this.form();
    const errors = this.errors();
    if (!current || !errors) return;
    this.tried.set(true);
    const invalid = firstInvalid(errors);
    if (invalid === undefined) {
      this.save.emit(current);
      return;
    }
    /* After the next render, so that the error is drawn before the focus moves. */
    afterNextRender(() => this.host.nativeElement.querySelector<HTMLElement>(`[data-field="${invalid}"]`)?.focus(), { injector: this.injector });
  }
  protected onClose(event: CustomEvent<NphEditPanelCloseDetail>): void {
    /* The panel closes itself; the page only learns it, so the next open starts clean. */
    if (!event.defaultPrevented) this.close.emit();
  }
}
