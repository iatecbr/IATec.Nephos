---
name: nephos-screen-recipes
description: Use when you must assemble a whole Nephos screen or one region of it from the shell, the 12-column grid and the documented blocks: a listing with page header, filter bar, paginated table and its empty, loading and error states; a form with form sections, fields, a footer action bar, a validation checklist or a document upload; editing one record in a side panel over a list; showing the result of an action; placing fields on a document with the viewer, the page thumbnails and the field palette. Gives one recipe per documented composition with the blocks to use and why, the layout rules, the accessibility and narrow-width behavior, the anti-patterns and the stories that show it. Says when a screen has no recipe, so you never invent a layout or a template.
---

# Nephos screen recipes

Answer in the language of the person you are talking to. This text is in English; tags, props and token names stay as written.

This skill answers one question: in what order and in what places do the documented blocks go on a screen. It composes only what this repository holds: the shell, the grid, and the blocks that have a sheet. It copies no rule of a block (open the sheet through the reference of `nephos-choose-component`) and it adds no layout, template or block. It does not choose a token (use `nephos-design-contract`) and it does not teach a framework (use `nephos-angular`, `nephos-react` or `nephos-vue`).

## How to use it

1. Find the recipe below that matches the request. A request with no recipe has no documented composition: say so, build it only from the pieces a sheet allows, and mark the screen as incomplete with the `GAP` block of `design.md` section 8, described in `nephos-design-contract`.
2. Read the recipe, then open the reference of every block it names. The reference is the sheet; the recipe only says where the block goes.
3. Write the block tag, never the pieces it is made of. Every block is a web component with its own tag and wrappers.
4. A cell that a block reference marks pending or not in code yet is an open point of the sheet: do not fill it in.

## The shell and the grid (`design.md` §2f)

The shell belongs to the system: the sidebar is 256 wide open and 80 collapsed (`layout/sidebar-expanded`, `layout/sidebar-collapsed`) and the top bar is 56 high (`layout/header-height`). No screen picks its own (A53). The screen starts inside the shell, which is the block `nph-shell`: it frames the `nph-sidebar`, the `nph-top-bar`, the content and the `nph-footer-action-bar`, and the content of a recipe goes in its default slot. A recipe never draws the sidebar or the top bar itself.

- **Columns.** Twelve at every breakpoint (`layout/columns`, A49). If a composition does not fit, change how many columns a block occupies, never how many columns exist.
- **Margin and gutter.** The page side margin is `layout/margin-compact` below 768 px, `layout/margin-default` from 768 to 1279 px and `layout/margin-wide` from 1280 px. The gutter is `layout/gutter`, always the same, and only aligns columns (A54). Space between items inside a column is a `space/stack` token, and between different subjects `space/section`.
- **Width.** What the person operates (table, form, panel) stops at `layout/max-app` (A51). What the person reads end to end stops at `layout/max-reading`.
- **Breakpoints.** There are four, `md` 768, `lg` 1024, `xl` 1280 and `xxl` 1600, and they are build values (A55). A block that changes at 768 px measures its own container, not the window, unless its sheet says otherwise. Do not write a media query of your own for a block.
- **Landmarks.** One `main` per page, and one h1 per page, which is the title of the page header block.

The reference [layout tokens](../nephos-design-contract/references/tokens/layout.md) lists every layout token with its use.

## The recipes

| Recipe | Use it for | Blocks |
|---|---|---|
| [Listing](recipes/listing.md) | A page that lists records the person searches, filters, sorts, pages and acts on by row | `nph-page-header`, `nph-filter-bar`, `nph-paginated-table`, `nph-empty-and-loading-states` |
| [Form](recipes/form.md) | A page or a step of a form with one or more subjects, a closing action and, when the sheets call for it, a checklist, an upload, a setting row or an option group | `nph-page-header`, `nph-form-section`, `nph-footer-action-bar`, `nph-validation-checklist`, `nph-document-upload`, `nph-summary-row-with-action`, `nph-collapsible-option-group` |
| [Edit panel](recipes/edit-panel.md) | Changing one record of a list without losing the list from view | `nph-edit-panel`, `nph-empty-and-loading-states` |
| [Action result](recipes/action-result.md) | Telling the person what an action did and what comes next | `nph-action-result` |
| [Place fields on a document](recipes/document-fields.md) | A screen that shows a PDF with its page strip and the field types to place on it | `nph-document-viewer`, `nph-page-thumbnails`, `nph-draggable-item-palette` |

Six blocks have no recipe of their own. `nph-shell` is the frame every recipe sits inside, not a screen: read its block reference for the slots, the menu modes and what the Shell owns. `nph-app-launcher` lives in the top bar, opened by its apps trigger, and `nph-top-bar` is the strip of the top area of the shell, with a place for that trigger. `nph-ai-panel` sits inside the send form of a document, below the tool row, or over the list of documents as a modal opened from a menu item; both placements are in its sheet, and neither is a screen. `nph-app-grid` is the body of the apps page, below the page header and the search of the page, in the Shell; the page gives it the apps and listens to its events. `nph-folder-picker` is a modal dialog that opens over any screen, from `Trocar pasta` of the send screen or from `Mover` of a document in the manage screen; it is not a screen either. `nph-participant-list` is the list of who signs a document and in which order, or who has access to a folder, in the signer step of the send and in the share of a folder; the step around it gives the title and the next actions, and the page needs one `nph-toast-region` for the `Desfazer` of a remove. For each, read the block reference and place it where the sheet says.

## The L1 to L10 labels are proposals, not templates

The page header sheet cites layouts named `L2 Listing`, `L3 Dashboard`, `L4 Step flow`, `L8 Detail`, `L9 Form and settings` and `L10 Reports`; other sheets cite the same labels. They name where a block appeared in the origin screens or in a proposal. They are not templates: the repository has no layout or template documented, and none may be created without a screen or an approved mock to extract it from (`fichas/blocos/README.md` section 4). Never write a tag, a class or a file named after one of these labels, and never state that a screen "uses layout L2". Say instead which blocks the screen has and in what order.

## Rules that hold for every recipe

- One primary solid action per context: one in the page header, one in the footer action bar, one in a panel. Two main actions anywhere is wrong.
- A card never holds a card. A block that is the content of a slot draws no card of its own.
- Every text a block shows is consumer content, already localized. A block has no default text.
- A state a block does not own is not drawn by that block: loading, error and focus belong to the piece that holds the data.
- Color is never the only sign of a state (A6).

## What this skill does not cover

A detail page, a login, a settings hub, a wizard with several screens and a mobile-only layout have no recipe, because no sheet or story composes them. Do not borrow a recipe for them: return a `GAP`. The report page with indicator cards, charts and a table of one period is not one of them: it is the block `nph-dashboard-with-cards-and-charts`, one element with the Page header in its `header` slot and the Paginated table in its `table` slot.
