/**
 * VALIDATION stories of `nph-stack` and `nph-stack-item` (provisional contract of DSA-203).
 *
 * They prove the column, the row, the gap scale, the wrapping and the weight of a child. The boxes are example
 * content and their labels come from the language dictionary, in `.storybook/i18n/`. Each page opens with what it
 * proves. The piece has no Docs page and its sheet is written after the Figma acceptance, so no page points to it.
 */
import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import './nph-stack';
import '../nph-stack-item/nph-stack-item';

const meta: Meta = {
  title: 'Components/nph-stack/Validation',
};
export default meta;
type Story = StoryObj;

/** Shortcut: the `nph-stack` stories dictionary in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).stackValidation;
}

const page = (storyId: string) => ({ piece: 'nph-stack', storyId: `components-nph-stack-validation--${storyId}` });

const frame = 'max-inline-size: var(--nph-layout-field-width);';
const box = 'padding: var(--nph-space-stack-snug); border: var(--nph-border-width) solid var(--nph-color-border); background: var(--nph-color-card); color: var(--nph-color-card-foreground);';

/** A column with the five gaps of the scale, one under the other. */
export const Vertical: Story = {
  name: 'Vertical',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return validationPage(
      context,
      page('vertical'),
      html`<div style=${frame}>
        <nph-stack gap="section">
          ${(['none', 'tight', 'snug', 'default', 'section'] as const).map(
            (gap) => html`<nph-stack gap=${gap}>
              <div style=${box}>${v.first}</div>
              <div style=${box}>${v.second}</div>
            </nph-stack>`,
          )}
        </nph-stack>
      </div>`,
    );
  },
};

/** A row, with the main and cross axis alignment. */
export const Horizontal: Story = {
  name: 'Horizontal',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return validationPage(
      context,
      page('horizontal'),
      html`<div style=${frame}>
        <nph-stack gap="section">
          ${(['start', 'center', 'end', 'between', 'around', 'evenly'] as const).map(
            (justify) => html`<nph-stack direction="horizontal" justify=${justify} align="center">
              <div style=${box}>${v.first}</div>
              <div style=${`${box} padding-block: var(--nph-space-stack);`}>${v.second}</div>
            </nph-stack>`,
          )}
        </nph-stack>
      </div>`,
    );
  },
};

/** A row that does not fit goes onto the next line when it wraps. */
export const Wrap: Story = {
  name: 'Wrap',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return validationPage(
      context,
      page('wrap'),
      html`<div style=${frame}>
        <nph-stack direction="horizontal" wrap>
          ${[v.first, v.second, v.third, v.fourth].map((label) => html`<div style=${box}>${label}</div>`)}
        </nph-stack>
      </div>`,
    );
  },
};

/** A child with a weight takes the free space of the row. */
export const Weight: Story = {
  name: 'Weight',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return validationPage(
      context,
      page('weight'),
      html`<div style=${frame}>
        <nph-stack direction="horizontal">
          <nph-stack-item><div style=${box}>${v.first}</div></nph-stack-item>
          <nph-stack-item weight="1"><div style=${box}>${v.second}</div></nph-stack-item>
          <nph-stack-item weight="3"><div style=${box}>${v.third}</div></nph-stack-item>
        </nph-stack>
      </div>`,
    );
  },
};
