import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectMessages } from '../../core/messages/messages';
import { EmptyState } from '../../shared/components/empty-state';
import { PageHeader } from '../../shared/components/page-header';

/** The page is empty for now: the screen comes in a later task of the proof application. */
@Component({
  selector: 'app-dashboard',
  imports: [EmptyState, PageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [heading]="messages.navigation.dashboard" [description]="messages.pages.dashboardDescription" />
    <app-empty-state [heading]="messages.states.comingSoonHeading" [description]="messages.states.comingSoonDescription" />
  `,
})
export class Dashboard {
  protected readonly messages = injectMessages();
}
