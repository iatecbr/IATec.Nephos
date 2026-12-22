import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormField, type FieldTree } from '@angular/forms/signals';
import { NphCheckboxControlDirective } from '@iatec/nephos-angular/nph-checkbox';
import { NphFieldComponent } from '@iatec/nephos-angular/nph-field';
import { NphFormSectionComponent } from '@iatec/nephos-angular/nph-form-section';
import { NphRadioComponent, NphRadioGroupDirective } from '@iatec/nephos-angular/nph-radio';
import { NphSliderControlDirective } from '@iatec/nephos-angular/nph-slider';
import { NphSwitchComponent } from '@iatec/nephos-angular/nph-switch';
import { fillMessage, injectMessages } from '../../../core/messages/messages';
import { fieldMessage } from '../../../shared/forms/field-message';
import { DIGESTS, type UserSettings } from '../user-settings.model';

/**
 * The notifications: two switches, the frequency of the summary as a group of radios, two checkboxes and a slider. `nph-switch` is not a
 * form control (a choice that goes with a submission is `nph-checkbox`), so its value is read and written by hand; the others bind with
 * `[formField]`. The summary is disabled while the e-mail switch is off, by a rule of the schema.
 */
@Component({
  selector: 'app-notifications-section',
  imports: [
    FormField,
    NphFormSectionComponent,
    NphCheckboxControlDirective,
    NphFieldComponent,
    NphRadioComponent,
    NphRadioGroupDirective,
    NphSliderControlDirective,
    NphSwitchComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-form-section [heading]="messages.settings.notifications.heading">
      <p class="description">{{ messages.settings.notifications.description }}</p>
        <div class="switches" role="group" [attr.aria-label]="messages.settings.notifications.switches">
          <nph-switch
            [text]="messages.settings.notifications.email"
            [checked]="notifications().email().value()"
            [disabled]="notifications().email().disabled()"
            (change)="toggle(notifications().email, $event)"
          />
          <nph-switch
            [text]="messages.settings.notifications.push"
            [checked]="notifications().push().value()"
            [disabled]="notifications().push().disabled()"
            (change)="toggle(notifications().push, $event)"
          />
        </div>
        <nph-field
          [label]="messages.settings.notifications.digest"
          [help]="messages.settings.notifications.digestHelp"
          [error]="message(notifications().digest)"
        >
          <div nphRadioGroup [formField]="notifications().digest">
            @for (digest of digests; track digest) {
              <nph-radio name="digest" [attr.value]="digest" [text]="messages.settings.notifications.digests[digest]" />
            }
          </div>
        </nph-field>
        <nph-field [label]="messages.settings.notifications.topics">
          <nph-checkbox [text]="messages.settings.notifications.mentions" [formField]="notifications().mentions" />
          <nph-checkbox [text]="messages.settings.notifications.reports" [formField]="notifications().reports" />
        </nph-field>
        <nph-field class="limit" [label]="messages.settings.notifications.dailyLimit" [help]="limitHelp()" [error]="message(notifications().dailyLimit)">
          <nph-slider [step]="1" [formField]="notifications().dailyLimit" />
        </nph-field>
    </nph-form-section>
  `,
  styles: `
    :host {
      display: block;
    }
    .description {
      margin: 0;
      color: var(--nph-color-muted-foreground);
      font-size: var(--nph-text-body-md-font-size);
      line-height: var(--nph-text-body-md-line-height);
    }
    /* The slider draws the value above its handle: the space keeps it off the checkbox above. */
    .limit {
      margin-block-start: var(--nph-space-stack);
    }
    .switches {
      display: flex;
      flex-direction: column;
      gap: var(--nph-space-inline);
    }
  `,
})
export class NotificationsSection {
  readonly notifications = input.required<FieldTree<UserSettings['notifications']>>();
  protected readonly messages = injectMessages();
  protected readonly digests = DIGESTS;

  protected limitHelp(): string {
    return fillMessage(this.messages.settings.notifications.dailyLimitHelp, { count: String(this.notifications().dailyLimit().value()) });
  }

  protected message<T>(field: FieldTree<T>): string {
    return fieldMessage(field);
  }

  /** Writes the new state of a switch into its field: the element says it on `change`, and a change by code says nothing. */
  protected toggle(field: FieldTree<boolean>, event: Event): void {
    field().value.set((event.target as HTMLInputElement).checked);
    field().markAsTouched();
  }
}
