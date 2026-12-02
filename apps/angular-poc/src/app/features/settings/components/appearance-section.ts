import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormField, type FieldTree } from '@angular/forms/signals';
import { NphCardDirective } from '@iatec/nephos-angular/nph-card';
import { NphFieldDirective } from '@iatec/nephos-angular/nph-field';
import { NphOptionDirective } from '@iatec/nephos-angular/nph-option';
import { NphRadioDirective, NphRadioGroupDirective } from '@iatec/nephos-angular/nph-radio';
import { NphSelectControlDirective } from '@iatec/nephos-angular/nph-select';
import { injectMessages } from '../../../core/messages/messages';
import { fieldMessage } from '../../../shared/forms/field-message';
import { BRANDS, COLOR_SCHEMES, type UserSettings } from '../user-settings.model';

/** The appearance: the brand and the color scheme. The page applies them to the document as soon as they change. */
@Component({
  selector: 'app-appearance-section',
  imports: [FormField, NphCardDirective, NphFieldDirective, NphOptionDirective, NphRadioDirective, NphRadioGroupDirective, NphSelectControlDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-card
      [heading]="messages.settings.appearance.heading"
      [headingLevel]="2"
      [description]="messages.settings.appearance.description"
    >
      <div class="fields">
        <nph-field required [label]="messages.settings.appearance.brand" [error]="message(appearance().brand)">
          <nph-select [placeholder]="messages.settings.appearance.brandPlaceholder" [formField]="appearance().brand">
            @for (brand of brands; track brand) {
              <nph-option [attr.value]="brand">{{ messages.settings.appearance.brands[brand] }}</nph-option>
            }
          </nph-select>
        </nph-field>
        <nph-field required [label]="messages.settings.appearance.colorScheme" [error]="message(appearance().colorScheme)">
          <div nphRadioGroup [formField]="appearance().colorScheme">
            @for (scheme of schemes; track scheme) {
              <nph-radio name="colorScheme" [attr.value]="scheme" [text]="messages.settings.appearance.schemes[scheme]" />
            }
          </div>
        </nph-field>
      </div>
    </nph-card>
  `,
  styles: `
    :host {
      display: block;
    }
    .fields {
      display: flex;
      flex-direction: column;
      gap: var(--nph-space-stack);
    }
  `,
})
export class AppearanceSection {
  readonly appearance = input.required<FieldTree<UserSettings['appearance']>>();
  protected readonly messages = injectMessages();
  protected readonly brands = BRANDS;
  protected readonly schemes = COLOR_SCHEMES;
  protected message(field: FieldTree<string>): string {
    return fieldMessage(field);
  }
}
