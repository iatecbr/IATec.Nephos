import { Component, inject } from '@angular/core';
import { NphButtonDirective } from '@iatec/nephos-angular/nph-button';
import { NPH_DIALOG_DATA, NphDialogClose, NphDialogFooter } from '@iatec/nephos-angular/dialog';

export interface User {
  name: string;
}

@Component({
  selector: 'app-edit-user',
  imports: [NphButtonDirective, NphDialogFooter, NphDialogClose],
  template: `
    <p id="dialog-user">{{ user.name }}</p>
    <ng-template nphDialogFooter>
      <nph-button text="Cancel" [nphDialogClose]="undefined" />
      <nph-button id="dialog-save" text="Save" [nphDialogClose]="user" />
    </ng-template>
  `,
})
export class EditUser {
  readonly user = inject(NPH_DIALOG_DATA) as User;
}
