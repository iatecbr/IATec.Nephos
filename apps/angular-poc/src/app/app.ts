import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AppShell } from './core/layout/app-shell';

@Component({
  selector: 'app-root',
  imports: [AppShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-shell />`,
})
export class App {}
