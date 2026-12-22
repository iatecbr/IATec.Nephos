import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormField, type FieldTree } from '@angular/forms/signals';
import { NphFieldComponent } from '@iatec/nephos-angular/nph-field';
import { NphFormSectionComponent } from '@iatec/nephos-angular/nph-form-section';
import { NphOptionComponent } from '@iatec/nephos-angular/nph-option';
import { NphRadioComponent, NphRadioGroupDirective } from '@iatec/nephos-angular/nph-radio';
import { NphSelectControlDirective } from '@iatec/nephos-angular/nph-select';
import { injectMessages } from '../../../core/messages/messages';
import { fieldMessage } from '../../../shared/forms/field-message';
import { BRANDS, COLOR_SCHEMES, type UserSettings } from '../user-settings.model';

/** The appearance: the brand and the color scheme. The page applies them to the document as soon as they change. */
@Component({
  selector: 'app-appearance-section',
  imports: [FormField, NphFieldComponent, NphFormSectionComponent, NphOptionComponent, NphRadioComponent, NphRadioGroupDirective, NphSelectControlDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-form-section [heading]="messages.settings.appearance.heading">
      <p class="description">{{ messages.settings.appearance.description }}</p>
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
