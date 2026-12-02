import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormField, type FieldTree } from '@angular/forms/signals';
import { NphFieldDirective } from '@iatec/nephos-angular/nph-field';
import { NphRichTextEditorControlDirective } from '@iatec/nephos-angular/nph-rich-text-editor';
import { injectMessages } from '../../../core/messages/messages';
import { fieldMessage } from '../../../shared/forms/field-message';

/**
 * The editor of the presentation. It is a component of its own, in a file of its own, so the editor and the library it bundles load with
 * the `@defer` block that holds it and not with the page.
 */
@Component({
  selector: 'app-bio-editor',
  imports: [FormField, NphFieldDirective, NphRichTextEditorControlDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-field [label]="messages.settings.profile.bio" [error]="message()">
      <nph-rich-text-editor [formField]="bio()" [texts]="messages.richTextEditor" />
    </nph-field>
  `,
  styles: `
    :host {
      display: block;
    }
  `,
})
export class BioEditor {
  readonly bio = input.required<FieldTree<string>>();
  protected readonly messages = injectMessages();
  protected message(): string {
    return fieldMessage(this.bio());
  }
}
