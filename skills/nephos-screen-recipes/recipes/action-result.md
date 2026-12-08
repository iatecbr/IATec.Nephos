# Recipe: action result

Tell the person what an action did and what comes next. Sources: the sheet of `nph-action-result`, `design.md` §2f and the grid rules in [SKILL.md](../SKILL.md).

## Goal

After an action the person made and waits an answer for, show one result: success, warning or error, with the next step, and the order of a queue when the action created one.

## Blocks

1. [`nph-action-result`](../../nephos-choose-component/references/blocks/action-result.md). Put it in the region of the page right after the action, or take the whole page. The `heading` says what happened, never a generic word such as `Sucesso`. In an error the text says whether the data was saved. Why: the person needs the result and the next step in one place.
2. Its actions are `nph-button` pieces in its named slots: the secondary one first and the main one last, at most two. The label is a verb and an object, such as `Acompanhar documento`. A third action belongs to the follow-up screen. Write the action as an `nph-button` even when it goes to another page, as the sheet says; `nph-link` does not exist.
3. Its order is an `nph-timeline` of the process type, only when the action created a queue of people or steps, such as signatures and approvals. Never in an error, because nothing was sent.
4. [`nph-dialog`](../../nephos-choose-component/references/components/nph-dialog.md) is the container only for an error or a warning that asks for an answer. A success never goes in a modal.

Neighbors that are not this recipe: a short message that goes away while the person stays on the same screen is an `nph-notification` or a toast; no data is `nph-empty`; an action still running is `nph-progress`; the system error page is not this block.

## Open point of the sheets

The action result sheet says an action that navigates is an `nph-button`, never `nph-link`. `design.md` A13 says navigation to another page is a link of the router of the framework, never a button. The two sources disagree and neither is closed. Follow the sheet in the slots of this block, wire the click to the router of the framework, and say that the point is open.

## Layout rules

- The card and the order are `layout/max-reading` wide, aligned to the start, with `space/section` between them. This is a result the person reads, not a panel they operate.
- Title to description is `space/stack-tight` and the order label to the list is `space/stack-snug`, both set by the block.
- When the two actions do not fit the footer they stack at full width, the main action on top and first in the DOM.
- In the modal container the footer follows `nph-dialog`.
- The block is a section inside `main`; it creates no h1. The `heading-level` goes below the h1 of the page.

## Accessibility

- In a region on the same page, a success is `role="status"` and a warning or an error is `role="alert"`. The focus does not move.
- With `replaces-content`, when the result takes the place of the form that had the focus, there is no live role and the focus goes to the region.
- In the whole page container there is no live role.
- The region is a section named by the title. The status icon is decorative; the type is told by the icon and by the written title, never color alone.
- In the modal, the focus goes into the dialog on open and back to the opener on close. Esc asks to close.

## Narrow width

The two actions stack at full width when they do not fit the footer, the main one on top and first in the DOM. The stories show the narrow case.

## Anti-patterns

- A generic title, or only `Algo deu errado` in an error.
- Two main actions in the footer.
- A success in a modal.
- The order in an error.
- `nph-link` for an action that navigates: the sheet uses `nph-button`.

## Stories that show it

- `packages/web-components/src/blocs/nph-action-result/nph-action-result.stories.ts`: `Variants`, `Narrow`, `Containers`, `RequiredExamples`.

The stories show the block alone, in its three types, two containers and the narrow width.
