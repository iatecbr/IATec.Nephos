import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { NphTimelineDirective } from '@iatec/nephos-angular/nph-timeline';
import type { NphTimelineItem } from '@iatec/nephos/nph-timeline';
import { fillMessage, injectMessages } from '../../../core/messages/messages';
import type { Activity, ActivityKind } from '../dashboard.model';
/** How each kind of event looks in the history: the status of its circle and, for a neutral one, the icon. Icons are core names of `nph-icon`. */
const LOOK: Readonly<Record<ActivityKind, Pick<NphTimelineItem, 'status' | 'icon'>>> = {
  'order-created': { status: 'neutral', icon: 'file' },
  'order-paid': { status: 'completed' },
  'order-shipped': { status: 'neutral', icon: 'paper-plane' },
  'order-canceled': { status: 'error' },
  'customer-registered': { status: 'neutral', icon: 'user' },
  'refund-issued': { status: 'warning' },
};
/** UTC-3, the time zone of the audience of the application, so the hour on screen does not depend on the machine that runs the page. */
const TIMEZONE = '-0300';
/** The history of what happened, from the most recent event to the oldest. */
@Component({
  selector: 'app-activity-timeline',
  imports: [NphTimelineDirective],
  providers: [DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nph-timeline
      type="history"
      [items]="items()"
      [label]="labels.label"
      [completedLabel]="labels.completedLabel"
      [currentLabel]="labels.currentLabel"
      [pendingLabel]="labels.pendingLabel"
      [errorLabel]="labels.errorLabel"
      [warningLabel]="labels.warningLabel"
      [loadingLabel]="labels.loadingLabel"
      [emptyHeading]="labels.emptyHeading"
      [emptyDescription]="labels.emptyDescription"
    />
  `,
  styles: `
    :host {
      display: block;
    }
  `,
})
export class ActivityTimeline {
  readonly activities = input.required<readonly Activity[]>();
  private readonly messages = injectMessages();
  protected readonly labels = this.messages.dashboard.activity;
  private readonly date = inject(DatePipe);
  protected readonly items = computed<NphTimelineItem[]>(() =>
    this.activities().map((activity) => ({
      id: activity.id,
      title: fillMessage(this.labels.kinds[activity.kind], { reference: activity.reference }),
      who: this.labels.actors[activity.actor],
      when: this.date.transform(activity.at, 'dd/MM/yyyy HH:mm', TIMEZONE) ?? activity.at,
      datetime: activity.at,
      marker: 'circle',
      ...LOOK[activity.kind],
    })),
  );
}
