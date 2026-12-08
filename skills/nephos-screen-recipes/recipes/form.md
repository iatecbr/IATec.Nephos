# Recipe: form

A page or a step of a form. Sources: the sheets of the blocks below, `design.md` §2f and the grid rules in [SKILL.md](../SKILL.md).

## Goal

Group the fields of a form by subject, show what is missing or met, and close the page or the step with one main action.

## Blocks, in order from the top of `main`

1. [`nph-page-header`](../../nephos-choose-component/references/blocks/page-header.md). The h1 of the page, with the page actions such as Save draft and Cancel. The primary action of a long form stays in the footer action bar, not here. A short form with a single subject puts its fields straight on the page under this block, with no form section.
2. [`nph-form-section`](../../nephos-choose-component/references/blocks/form-section.md). One per subject of the form, each with its `heading` and the fields in its slot. Why: it shows where each group of fields starts and ends. The parent stacks the sections with `space/section`; the block sets no outer margin. The fields inside are `nph-field` around `nph-input`, `nph-select`, `nph-textarea`, `nph-date-picker`, `nph-switch`, `nph-checkbox` or `nph-radio`.
3. Optional, only when the form needs it, inside a form section or in the step:
   - [`nph-validation-checklist`](../../nephos-choose-component/references/blocks/validation-checklist.md), as `kind` status to show whether each requirement of the step is met, or as `kind` attestation for boxes the person checks before deciding. One list is one role: never mix icons and boxes.
   - [`nph-document-upload`](../../nephos-choose-component/references/blocks/document-upload.md), inside the slot of a form section whose subject is a document: the file zone, then Name, then Type. It draws no card and no title.
   - [`nph-summary-row-with-action`](../../nephos-choose-component/references/blocks/summary-row-with-action.md), one row per setting that most people keep and some change, in a step. Stack the rows with `space/stack-snug` and no divider.
   - [`nph-collapsible-option-group`](../../nephos-choose-component/references/blocks/collapsible-option-group.md), options few people change, after the main fields, closed at the start. It uses the summary row as its row.
4. [`nph-footer-action-bar`](../../nephos-choose-component/references/blocks/footer-action-bar.md). The end of each step of a flow, or of a one-step form with one main action. One main action, Back, and at most one secondary action. The error of a send is an inline `nph-notification` right above the bar. A flow with steps puts `nph-stepper` at the top of the form, never in the bar.

## Layout rules

- The form is operated, so the column stops at `layout/max-app` (A51). The form section takes the width of the form column.
- The sections stack with `space/section`. The items inside one slot are 24 px apart by the sheet of the block; do not add `space/section` between them.
- A section holds no `nph-card`, no save action and no footer action bar.
- The footer action bar is sticky at the bottom of the scroll container of the content column, not fixed to the window. The consumer gives that container a bottom scroll padding equal to the height of the bar, so the bar never hides a focused field.
- The side padding of the bar follows the page margin: `layout/margin-compact` below 768 px, `layout/margin-default`, `layout/margin-wide` from 1280 px, measured on the container.
- The document upload needs a form column of at least 668 px for its compact zone; below that the zone falls back by itself.

## Accessibility

- The title of a section is a heading of level 2 by default, under the h1 of the page. It is not a landmark and not a Tab stop. Never use `nph-label` as a section title.
- Each control is named by the label of its `nph-field`. A field error is written text from `nph-field`, never a notification.
- After a validation error the focus goes to the first invalid field. After a send error it stays on the main action. The footer action bar moves no focus and does not submit on Enter; the screen handles Enter in its own form.
- The main action is always enabled and validates on click. No disabled state and no tooltip on a disabled button.
- The validation checklist has no live region, so the product announces the group error when it appears after an attempt to approve.
- The attestation is a group of `nph-checkbox` inside one `nph-field`, named by its label. Do not put an `nph-field` around a single box.

## Narrow width

- The footer action bar stacks below its minimum width, with the main action first in the DOM. It never reorders with CSS.
- With more than three visible positions the secondary action, Cancel and Save draft go to the More actions menu, in that order. Back and the main action never leave.
- The page margin becomes `layout/margin-compact` below 768 px.
- A validation checklist holds up to 7 items per group; above that the page splits them into groups with their own title.

## Anti-patterns

- A form section around a short form with one subject.
- An `nph-card` inside a form section, or two headers in one section.
- A container around each field.
- Two main actions in the footer action bar, or Cancel in outline.
- Back and Continue inside `nph-stepper`.
- A save action inside a form section, or a main action disabled until the form is valid.
- Selection or bulk actions in the footer action bar; they belong to `nph-toolbar`.
- A counter such as 3 of 5, or an action per item, in the validation checklist.
- A card or a second title inside the document upload.
- A disabled button in a read-only summary row.

## Stories that show it

- `packages/web-components/src/blocs/nph-form-section/nph-form-section.stories.ts`: `Default`, `RequiredExamples`, `Limits`.
- `packages/web-components/src/blocs/nph-footer-action-bar/nph-footer-action-bar.stories.ts`: `Row`, `Stacked`, `States`, `RequiredExamples`, `FixedBar`.
- `packages/web-components/src/blocs/nph-validation-checklist/nph-validation-checklist.stories.ts`: `StatusList`, `Attestation`, `RequiredExamples`, `Limits`.
- `packages/web-components/src/blocs/nph-document-upload/nph-document-upload.stories.ts`: `Layout`, `States`, `RequiredExamples`, `Limits`.
- `packages/web-components/src/blocs/nph-summary-row-with-action/nph-summary-row-with-action.stories.ts`: `Variants`, `States`, `RequiredExamples`, `Limits`.
- `packages/web-components/src/blocs/nph-collapsible-option-group/nph-collapsible-option-group.stories.ts`: `Variants`, `TriggerStates`, `Loading`, `Limits`, `RequiredExamples`.
- `packages/web-components/src/blocs/nph-page-header/nph-page-header.stories.ts`: `SideBySide`, `Stacked`, `ItemHeader`, `RequiredExamples`.

No story composes a whole form. The document upload demo draws the block inside an `nph-form-section`; the other stories show each block alone, and `FixedBar` shows the fixed footer bar.
