import { Component, computed, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { NphDialogController } from '@iatec/nephos-angular/dialog';
import { NphButtonDirective } from '@iatec/nephos-angular/nph-button';
import { NphFieldDirective } from '@iatec/nephos-angular/nph-field';
import { NphInputControlDirective } from '@iatec/nephos-angular/nph-input';
import { NphTogglebuttonDirective } from '@iatec/nephos-angular/nph-togglebutton';
import { NphToastController } from '@iatec/nephos-angular/toast';
import { EditUser } from './edit-user';

@Component({
  selector: 'app-home',
  imports: [FormField, NphButtonDirective, NphFieldDirective, NphInputControlDirective, NphTogglebuttonDirective],
  template: `
    <h1 id="home-title">Home</h1>
    <nph-button id="save" text="Save" severity="primary" />
    <nph-togglebutton id="bold" text="Bold" [pressed]="bold()" (nphChange)="bold.set($event.detail.pressed)" />
    <p id="bold-state">{{ bold() }}</p>
    <nph-field label="E-mail" required [error]="message()">
      <nph-input id="email" type="email" [formField]="profile.email" />
    </nph-field>
    <p id="email-model">{{ model().email }}</p>
    <nph-button id="open-dialog" text="Open dialog" (click)="openDialog()" />
    <nph-button id="open-toast" text="Show toast" (click)="showToast()" />
    <p id="dialog-result">{{ result() }}</p>
  `,
})
export class Home {
  private readonly dialogs = inject(NphDialogController);
  private readonly toasts = inject(NphToastController);
  readonly bold = signal(false);
  readonly result = signal('');
  readonly model = signal({ email: '' });
  readonly profile = form(this.model, (path) => required(path.email, { message: 'Enter an e-mail' }));
  readonly message = computed(() => (this.profile.email().touched() ? (this.profile.email().errors()[0]?.message ?? '') : ''));

  async openDialog(): Promise<void> {
    const dialog = await this.dialogs.create({ component: EditUser, heading: 'Edit user', data: { name: 'Ada' } });
    await dialog.present();
    const { data, role } = await dialog.onDidDismiss();
    this.result.set(`${role}:${(data as { name: string } | undefined)?.name ?? ''}`);
  }

  async showToast(): Promise<void> {
    const toast = await this.toasts.create({ description: 'User saved', severity: 'success' });
    await toast.present();
  }
}
