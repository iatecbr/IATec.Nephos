# Recipe: edit panel

Change one record of a list or a management screen while the list stays in view. Sources: the sheet of `nph-edit-panel`, the sheet of `nph-empty-and-loading-states`, `design.md` §2f and the grid rules in [SKILL.md](../SKILL.md).

## Goal

Open a modal panel on the right over the list, show the fields of one record, apply the change only on Save, and tell the person the result.

## Blocks

1. The list underneath is the listing recipe ([listing](listing.md)) or any list or management screen. It stays on the page and becomes inert while the panel is open.
2. [`nph-edit-panel`](../../nephos-choose-component/references/blocks/edit-panel.md). Flush to the right edge, the height of the window, with the scrim. The fields of the record go in its default slot, each in an `nph-field`. Write the verb of the task on Save, such as `Salvar permissões`. Why: the person needs a safe way out by Cancel and the change applies only on save.
3. [`nph-empty-and-loading-states`](../../nephos-choose-component/references/blocks/empty-and-loading-states.md). The panel draws this block itself in `state` loading. Do not draw a skeleton or a loading shape in the body. When the load of the record fails, the page places this block in `state` error in the body, with Try again.
4. [`nph-notification`](../../nephos-choose-component/references/components/nph-notification.md) as a toast, placed by `nph-toast-region`. The page reports the result of a save that goes on after the panel closed. A save error is not a toast: the panel has the `save-error` state.

A short task of one or two questions is an `nph-dialog`, not this recipe. The filters of a list are the filter bar, not this recipe. An adjustment that applies at once with no Save is not this recipe.

## The states, set by the page

| State | What the page does |
|---|---|
| `rest` | The person edits the body. Set `dirty` when the body has changes. |
| `loading` | The body shows the wait and Save is disabled. Close is focused. |
| `saving` | Save shows a spinner and keeps its text. Cancel and close stay enabled. |
| `save-error` | An error notice sits at the top of the body, the field in error has the focus and the data stay. |

The page handles the save event, sends, then sets the state. Save without changes closes the panel and sends nothing.

## Layout rules

- The width is the default `layout/dialog-md` on a wide window and the full screen below 768 px. The window decides; the page never chooses a width and there is no third, wide width.
- Only the body scrolls. When the header, the footer and one large row do not fit in a short window, the whole panel scrolls.
- The panel is a floating layer: it uses `color/dialog`, `elevation/drawer` and `overlay/scrim`, which the block sets. Do not add a card inside it.
- A click on the scrim does not close the panel.

## Accessibility

- A modal dialog named by its heading, an h2. The page behind is inert and Tab stays inside the panel.
- On open the focus goes to the control with autofocus, else the first focusable of the body, then of the footer, then to close. While loading it goes to close.
- Esc asks to close. With a list open inside the panel, Esc closes the list first.
- Do not disable Save until the form is valid: show the error on click. Save is disabled only while loading.
- Cancel is a secondary outline button, never solid, because the solid one has the color of the panel in dark.
- A save error is an icon, a text and the message in the field, never color alone.

## Narrow width

The panel takes the full screen below 768 px and its own buttons are always large, 44 px. The fields of the body are the page's own and use the large size on a touch screen.

## Anti-patterns

- Save disabled until the form is valid.
- A solid Cancel.
- A skeleton in the body while it loads on open.
- Closing by a click on the scrim.
- A new drawer component for this panel, or a second modal opened over it.

## Stories that show it

- `packages/web-components/src/blocs/nph-edit-panel/nph-edit-panel.stories.ts`: `Variants`, `HeaderParts`, `RequiredExamples`, `DangerFocus`, `Limits`, `SuccessToast`, `EditPanelFrame`.
- `packages/web-components/src/blocs/nph-empty-and-loading-states/nph-empty-and-loading-states.stories.ts`: `Loading`, `ErrorState`.

The `EditPanelFrame` story is named Edit panel frame and `SuccessToast` is named Success toast. The edit panel demo draws the empty and loading states block for the load error.
