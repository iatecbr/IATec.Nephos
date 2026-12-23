/**
 * VALIDATION stories of `nph-grid` and `nph-grid-item` (provisional contract of DSA-204).
 *
 * They prove the 12 columns divided by span, the responsive spans and the two gaps. The boxes are example content
 * and their labels come from the language dictionary, in `.storybook/i18n/`. Each page opens with what it proves.
 * The piece has no Docs page and its sheet is written after the Figma acceptance, so no page points to it.
 */
import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import './nph-grid';
import '../nph-grid-item/nph-grid-item';

const meta: Meta = {
  title: 'Components/nph-grid/Validation',
};
export default meta;
type Story = StoryObj;

/** Shortcut: the `nph-grid` stories dictionary in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).gridValidation;
}

const page = (storyId: string) => ({ piece: 'nph-grid', storyId: `components-nph-grid-validation--${storyId}` });

const box = 'padding: var(--nph-space-stack-snug); border: var(--nph-border-width) solid var(--nph-color-border); background: var(--nph-color-card); color: var(--nph-color-card-foreground);';

/** Each item says how many of the 12 columns it takes. */
export const Spans: Story = {
  name: 'Spans',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return validationPage(
      context,
      page('spans'),
      html`<nph-grid>
        <nph-grid-item span-md="12"><div style=${box}>${v.full}</div></nph-grid-item>
        <nph-grid-item span-md="8"><div style=${box}>${v.main}</div></nph-grid-item>
        <nph-grid-item span-md="4"><div style=${box}>${v.side}</div></nph-grid-item>
        <nph-grid-item span-md="4"><div style=${box}>${v.third}</div></nph-grid-item>
        <nph-grid-item span-md="4"><div style=${box}>${v.third}</div></nph-grid-item>
        <nph-grid-item span-md="4"><div style=${box}>${v.third}</div></nph-grid-item>
      </nph-grid>`,
    );
  },
};

/** The span changes by breakpoint: one column on the phone, then two, then three. */
export const Responsive: Story = {
  name: 'Responsive',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return validationPage(
      context,
      page('responsive'),
      html`<nph-grid>
        ${[1, 2, 3, 4, 5, 6].map(
          (n) => html`<nph-grid-item span-md="6" span-lg="4"><div style=${box}>${v.card} ${n}</div></nph-grid-item>`,
        )}
      </nph-grid>`,
    );
  },
};

/** The default gap is the gutter of the layout; the panel gap is tighter. */
export const Gaps: Story = {
  name: 'Gaps',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return validationPage(
      context,
      page('gaps'),
      html`<div style="display: grid; gap: var(--nph-space-section);">
        ${(['default', 'panel'] as const).map(
          (gap) => html`<nph-grid gap=${gap}>
            ${[1, 2, 3, 4].map((n) => html`<nph-grid-item span="6"><div style=${box}>${v.card} ${n}</div></nph-grid-item>`)}
          </nph-grid>`,
        )}
      </div>`,
    );
  },
};
