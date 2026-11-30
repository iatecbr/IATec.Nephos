/**
 * VALIDATION stories of `nph-split-button`.
 *
 * They prove the contract accepted in Figma (documentation `7995:6038`, set `7735:338`) and the
 * decisions of DSA-109: the eight type and emphasis pairs, the three sizes, the states (default,
 * open, loading, disabled, the main part alone and the arrow alone disabled), the seven brands in light and
 * dark, the menu aligned to the
 * end edge of the group, the two events and the three required examples. Every story shows the same
 * group in light and in dark mode, in the same story, through `data-nph-color-scheme` on the frame
 * (P20, P67).
 *
 * Hover and focus belong to `nph-button`: they show up by moving the mouse over a part and by
 * navigating with Tab (two stops, one per part); the component test measures the junction corners and
 * the focus on top. Each page opens with what it proves and points to the sheet, since the piece has no
 * Docs page. The example text and the captions come from the language dictionary, under the key
 * `splitButtonValidation` (`docs/i18n.md`, "Storybook"); the row and column names of the matrices are
 * the technical attributes, the same in any language.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

import { format, translations } from '../../../../../.storybook/i18n/index.js';
import { brandFrames } from '../../shared/docs/brands';
import { matrix } from '../../shared/docs/page';
import { localeOf, validationPage, validationTitle } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import './nph-split-button';
import { NPH_SPLIT_BUTTON_EMPHASES } from './nph-split-button';
import type { NphSplitButtonEmphasis, NphSplitButtonSeverity } from './nph-split-button';
import { deletion, form, inScheme, listHeader, saveItems, split } from './nph-split-button.demo';
import type { Scheme } from './nph-split-button.demo';

const meta: Meta = {
  title: 'Components/nph-split-button/Validation',
};

export default meta;

type Story = StoryObj;

/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).splitButtonValidation;
}

/* Demonstration frame. Not a precedent for component CSS. */
const stack = 'display: flex; flex-direction: column; gap: var(--nph-space-stack);';
const modesFrame = 'display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--nph-space-stack);';
const statusStyle = 'color: var(--nph-color-muted-foreground);';
/** Room under a group for its menu, so the open state does not cover the next row. */
const menuRoom = 'min-block-size: var(--nph-layout-input-width);';

const page = (storyId: string) => ({
  piece: 'nph-split-button',
  storyId: `components-nph-split-button-validation--${storyId}`,
  sheet: true,
});

/** What a story draws in one mode; the caption names the mode and, when given, the example. */
type ModeContent = (title: string) => TemplateResult;

/** The same demonstration in both modes, each with its caption. */
function inBothModes(context: GlobalsContext | undefined, storyId: string, content: ModeContent, name?: string): TemplateResult {
  const v = t(context);
  const modes: Array<[Scheme, string]> = [
    ['light', v.lightCaption],
    ['dark', v.darkCaption],
  ];
  const title = validationTitle(context, 'nph-split-button', page(storyId).storyId);
  return html`<div style=${modesFrame}>
    ${modes.map(([scheme, caption]) => {
      const label = name === undefined ? caption : `${name} · ${caption}`;
      return inScheme(scheme, label, content(`${title} · ${label}`));
    })}
  </div>`;
}

/** The eight type and emphasis pairs of the set. */
const PAIRS: ReadonlyArray<[NphSplitButtonSeverity, NphSplitButtonEmphasis]> = [
  ['secondary', 'solid'],
  ['secondary', 'outline'],
  ['secondary', 'ghost'],
  ['primary', 'solid'],
  ['primary', 'outline'],
  ['primary', 'light'],
  ['primary', 'ghost'],
  ['danger', 'outline'],
];

/** The eight pairs, with the label alone and with the start icon: the Figma `tipo` and `enfase`. */
export const Matrix: Story = {
  name: 'Matrix',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const cell = (severity: NphSplitButtonSeverity, emphasis: NphSplitButtonEmphasis, iconStart: string): TemplateResult =>
      split({ text: v.save, menuLabel: v.saveMenuLabel, items: saveItems(v), severity, emphasis, iconStart });
    return validationPage(
      context,
      page('matrix'),
      inBothModes(context, 'matrix', (label) =>
        matrix(
          label,
          ['start icon: no', 'start icon: yes'],
          PAIRS.map(([severity, emphasis]) => ({
            label: `severity: ${severity} · emphasis: ${emphasis}`,
            cells: [cell(severity, emphasis, ''), cell(severity, emphasis, 'floppy-disk')],
          })),
        ),
      ),
    );
  },
};

/** The three sizes: both parts change together, at 28, 36 and 44 px, and the arrow is square. */
export const Sizes: Story = {
  name: 'Sizes',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const sizes = ['compact', 'default', 'large'] as const;
    return validationPage(
      context,
      page('sizes'),
      inBothModes(context, 'sizes', (label) =>
        matrix(
          label,
          ['severity: secondary', 'severity: primary'],
          sizes.map((size) => ({
            label: `size: ${size}`,
            cells: [
              split({ text: v.save, menuLabel: v.saveMenuLabel, items: saveItems(v), size }),
              split({ text: v.save, menuLabel: v.saveMenuLabel, items: saveItems(v), size, severity: 'primary', iconStart: 'floppy-disk' }),
            ],
          })),
        ),
      ),
    );
  },
};

/** Default, loading, disabled, and the main part alone or the arrow alone disabled: the other part stays normal. */
export const States: Story = {
  name: 'States',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const base = { text: v.save, menuLabel: v.saveMenuLabel, items: saveItems(v) };
    return validationPage(
      context,
      page('states'),
      inBothModes(context, 'states', (label) =>
        matrix(label, ['severity: secondary', 'severity: primary'], [
          { label: 'state: default', cells: [split(base), split({ ...base, severity: 'primary' })] },
          { label: 'state: loading', cells: [split({ ...base, loading: true }), split({ ...base, severity: 'primary', loading: true })] },
          { label: 'state: disabled', cells: [split({ ...base, disabled: true }), split({ ...base, severity: 'primary', disabled: true })] },
          {
            label: 'main-disabled',
            cells: [split({ ...base, mainDisabled: true }), split({ ...base, severity: 'primary', mainDisabled: true })],
          },
          {
            label: 'menu-disabled',
            cells: [split({ ...base, menuDisabled: true }), split({ ...base, severity: 'primary', menuDisabled: true })],
          },
        ]),
      ),
    );
  },
};

/** Open: the arrow takes the hover tone with the chevron up, and the menu opens below the group on its end edge. */
export const Open: Story = {
  name: 'Open',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return validationPage(
      context,
      page('open'),
      inBothModes(context, 'open', () => html`<div style=${`${menuRoom} display: flex; justify-content: flex-end;`}>${form(v, true)}</div>`),
    );
  },
};

/** The status text under a group: it is replaced by a listener, and re-rendered only when the language changes. */
function interactive(context: GlobalsContext | undefined): TemplateResult {
  const v = t(context);
  const status = (event: Event): HTMLElement | null => (event.currentTarget as HTMLElement).querySelector('output');
  const onAction = (event: Event): void => {
    const output = status(event);
    if (output) {
      output.textContent = v.statusAction;
    }
  };
  const onSelect = (event: Event): void => {
    const output = status(event);
    if (output) {
      output.textContent = format(v.statusSelected, { value: (event as CustomEvent<{ value: string }>).detail.value });
    }
  };
  return html`<div style="${stack} align-items: flex-start; ${menuRoom}" @nph-main-action=${onAction} @nph-item-select=${onSelect}>
    ${form(v)}
    <output aria-live="polite" style=${statusStyle} .textContent=${v.statusIdle}></output>
  </div>`;
}

/** The main part fires nph-main-action; choosing an item fires nph-item-select with its value, and the two never mix. */
export const Interactive: Story = {
  name: 'Interactive',
  render: (_args, context: GlobalsContext) =>
    validationPage(context, page('interactive'), inBothModes(context, 'interactive', () => interactive(context))),
};

/** The three required examples of the accepted documentation, each in light and dark mode. */
export const Examples: Story = {
  name: 'Examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return validationPage(
      context,
      page('examples'),
      html`<div style=${stack}>
        ${inBothModes(context, 'examples', () => html`<div style=${`${menuRoom} display: flex; justify-content: flex-end;`}>${form(v, true)}</div>`, v.exampleForm)}
        ${inBothModes(context, 'examples', () => listHeader(v), v.exampleList)}
        ${inBothModes(context, 'examples', () => deletion(v), v.exampleDeletion)}
      </div>`,
    );
  },
};

/** The seven brands in light and dark: the primary type follows the brand of the frame in every emphasis, and so does the focus. */
export const Brands: Story = {
  name: 'Brands',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return validationPage(
      context,
      page('brands'),
      brandFrames(
        validationTitle(context, 'nph-split-button', page('brands').storyId),
        () => html`${NPH_SPLIT_BUTTON_EMPHASES.map(
          (emphasis) => split({ text: v.save, menuLabel: v.saveMenuLabel, items: saveItems(v), severity: 'primary', emphasis }),
        )}`,
      ),
    );
  },
};
