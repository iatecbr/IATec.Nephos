import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormField, type FieldTree } from '@angular/forms/signals';
import { NphFieldComponent } from '@iatec/nephos-angular/nph-field';
import { NphFormSectionComponent } from '@iatec/nephos-angular/nph-form-section';
import { NphInputControlDirective } from '@iatec/nephos-angular/nph-input';
import { NphSkeletonComponent } from '@iatec/nephos-angular/nph-skeleton';
import { injectMessages } from '../../../core/messages/messages';
import { fieldMessage } from '../../../shared/forms/field-message';
import type { UserSettings } from '../user-settings.model';
import { BioEditor } from './bio-editor';

/** The profile: name, e-mail, phone and the presentation, whose editor loads when the block comes into view. */
@Component({
  selector: 'app-profile-section',
  imports: [BioEditor, FormField, NphFormSectionComponent, NphFieldComponent, NphInputControlDirective, NphSkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-form-section [heading]="messages.settings.profile.heading">
      <p class="description">{{ messages.settings.profile.description }}</p>
        <nph-field required [label]="messages.settings.profile.name" [error]="message(profile().name)">
          <nph-input autocomplete="name" [formField]="profile().name" />
        </nph-field>
        <nph-field required [label]="messages.settings.profile.email" [error]="message(profile().email)">
          <nph-input type="email" autocomplete="email" [formField]="profile().email" />
        </nph-field>
        <nph-field [label]="messages.settings.profile.phone" [help]="messages.settings.profile.phoneHelp" [error]="message(profile().phone)">
          <nph-input type="tel" autocomplete="tel" [formField]="profile().phone" />
        </nph-field>
        @defer (on viewport; prefetch on idle) {
          <app-bio-editor [bio]="profile().bio" />
        } @placeholder {
          <nph-skeleton shape="block" class="editor-skeleton" [attr.aria-label]="messages.settings.profile.bioLoading" />
        }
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
    .editor-skeleton {
      block-size: var(--nph-chart-plot-height);
    }
  `,
})
export class ProfileSection {
  readonly profile = input.required<FieldTree<UserSettings['profile']>>();
  protected readonly messages = injectMessages();
  protected message(field: FieldTree<string>): string {
    return fieldMessage(field);
  }
}
