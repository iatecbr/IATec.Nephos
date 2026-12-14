# Recipe: place fields on a document

A screen that shows a PDF with its page strip and the field types to place on it, such as the step where the person places signature fields. Sources: the sheets of the three blocks, `design.md` §2f and the grid rules in [SKILL.md](../SKILL.md).

## Goal

Show the pages of a PDF, let the person jump between pages, and let them place a field on the page by dragging a type or by inserting it with a click, Enter or Space.

## Blocks

1. [`nph-document-viewer`](../../nephos-choose-component/references/blocks/document-viewer.md). The main area of the screen. It draws no PDF: the product draws each page into the slot of that page and only the pages in view. It places and signs nothing; it reports what the person did with one event. Only for PDF.
2. [`nph-page-thumbnails`](../../nephos-choose-component/references/blocks/page-thumbnails.md). Beside the viewer on a wide screen, the vertical strip, with its title; below the viewer on a narrow screen and on the phone, the horizontal strip, with no title. The sheet allows the vertical strip on either side of the viewer, chosen by the screen. It is navigation only.
3. [`nph-draggable-item-palette`](../../nephos-choose-component/references/blocks/draggable-item-palette.md). A narrow panel beside the viewer, with the field types in groups, after the person chose the participant the fields belong to. It places no field: it says which type was chosen and the page or the viewer receives it.

## What the page owns

The page owns the total, the current page, the zoom, the fields and the person. It shows the page the thumbnails chose in the viewer. A change of page that comes from the viewer is written on the `current` of the thumbnails, which fires no event, so the two never loop. After a field is inserted, the page writes the announcement of the palette with the type, the person and the page.

## Gaps of the sheets

The palette sheet sends two things to other blocks: the participant list that chooses the person, which is [`nph-participant-list`](../../nephos-choose-component/references/blocks/participant-list.md) and is not part of this recipe, and the field panel that sets up a field after the drop, which does not exist in the package. This recipe does not draw them. For the field panel, return a `GAP` and do not invent a block.

## Layout rules

- The viewer takes the main area of the screen. The thumbnails and the palette are the side areas, beside it.
- The palette is narrow: it adapts to the width of its container and needs at least 262 px.
- The sheet of the viewer stays in the light scheme in both themes, because a PDF is white paper. A field box is never drawn in the dark scheme over the paper.
- The sheets give no column count, side or gap for this screen. Do not state one; use the grid rules above and say the split was your choice.

## Accessibility

- The viewer frame is a region named by the file name. Each sheet is a region named by the page and the total. A box that operates is a native button; a signed or read-only box is text and takes no focus.
- The viewer bar is one Tab stop with a roving tabindex; the arrows move between its buttons.
- The thumbnails strip is one Tab stop and the arrows move the focus without changing the page. Enter, Space or a click goes to the page. The current page is marked by `aria-current`, not by the color of the number.
- Dragging is never the only way to place a field. A click, Enter and Space on a palette item insert it, and the keyboard never drags.
- The name of the person is always text, in the title of the palette.

## Narrow width

- The thumbnails go below the viewer, horizontal, with no title.
- The viewer bar loses the counter, and Download PDF and the zoom go to the More menu.
- The palette keeps its one-column list. A grid of two columns is not allowed.

## Anti-patterns

- Making the viewer draw the PDF, or adding a PDF engine to the block.
- Using the thumbnails to select, reorder, delete or edit pages.
- Drawing a field marker, a selection or a drag handle over a thumbnail.
- Dragging as the only way to place a field.
- A separate Insert button in the palette: the item itself inserts.
- A mark such as Required or Optional under every box: required is marked only on the missing box.
- A gallery of photos built with the thumbnails: use `nph-image` in a list or `nph-carousel`.

## Stories that show it

- `packages/web-components/src/blocs/nph-document-viewer/nph-document-viewer.stories.ts`: `Modes`, `FieldBoxes`, `BlockStates`, `RequiredExamples`, `Limits`, `Interaction`.
- `packages/web-components/src/blocs/nph-page-thumbnails/nph-page-thumbnails.stories.ts`: `Orientations`, `PhotoStates`, `RequiredExamples`, `Limits`, `Interaction`.
- `packages/web-components/src/blocs/nph-draggable-item-palette/nph-draggable-item-palette.stories.ts`: `States`, `ItemStates`, `RequiredExamples`, `Limits`, `Interaction`.

No story composes the three blocks on one screen. The stories show each block alone.
