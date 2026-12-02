# Events that an element fires and does not declare in `HTMLElementEventMap`

This note has no translations: it is an internal note for the owners of the components, not usage documentation. See [`../../i18n.md`](../../i18n.md).

Task DSA-160, 2026-12-02. It is a finding, not a decision: nothing here changes a component, and the Angular guide does not depend on it (the guide uses the
outputs that `@iatec/nephos-angular` types). The owners of the components, Elvys and Helielton, decide whether to act on it.

## What was found

`docs/consuming.md` said that a component with an event declares it in `HTMLElementEventMap`, with `nph-togglebutton` as the example. That holds for that
component and for many others, and it does not hold for every element. In the source of the components at `0747a103`, the elements below fire an
`nph-` event with no entry for it in the `declare global { interface HTMLElementEventMap }` of their own file. With `addEventListener` on such an element,
the event is typed as `Event` and `detail` needs a cast; with a template listener in Angular, the output of the directive is typed, because the generator reads
the event and its `detail` from the source of the component (P146 item 9).

The list comes from running the event reader of the generator (`readEvents` in `packages/angular/scripts/generate.mjs`) on the source of each
`packages/web-components/src/components/nph-*/nph-*.ts` and comparing the names with the entries of the map in the same file. The column "Typed by another
element" names the elements whose map has an entry with the same name: the type of that entry is the one the global map holds for the name, and it may not
be the `detail` that this element fires.

| Element | Event | `detail` it fires | Typed by another element |
|---|---|---|---|
| `nph-accordion-item` | `nph-toggle` | `NphAccordionItemToggleDetail` | `nph-sidebar-item`, `nph-sidebar-rail-button`, `nph-sidebar-subitem` |
| `nph-calendar` | `nph-month-change` | `NphCalendarMonthDetail` | none |
| `nph-calendar` | `nph-pick` | `NphCalendarPickDetail` | none |
| `nph-collapsible` | `nph-toggle` | `NphCollapsibleToggleDetail` | `nph-sidebar-item`, `nph-sidebar-rail-button`, `nph-sidebar-subitem` |
| `nph-context-menu` | `nph-open` | `NphContextMenuOpenDetail` | none |
| `nph-context-menu` | `nph-close` | `NphContextMenuCloseDetail` | `nph-dialog` |
| `nph-context-menu` | `nph-item-select` | `NphContextMenuItemSelectDetail` | `nph-dropdown-menu` |
| `nph-data-table` | `nph-row-action` | `NphTableRowActionDetail` | `nph-table` |
| `nph-data-table` | `nph-page-change` | `NphPaginationChangeDetail` | `nph-pagination` |
| `nph-menubar` | `nph-item-select` | `NphMenubarItemSelectDetail` | `nph-dropdown-menu` |
| `nph-notification` | `nph-action` | `NphNotificationActionDetail` | none |
| `nph-notification` | `nph-close` | `NphNotificationCloseDetail` | `nph-dialog` |
| `nph-popconfirm` | `nph-cancel` | `NphPopconfirmCancelDetail` | none |
| `nph-popconfirm` | `nph-confirm` | no `detail` | none |
| `nph-popover` | `nph-close` | `NphPopoverCloseDetail` | `nph-dialog` |
| `nph-sidebar` | `nph-close` | `NphSidebarCloseDetail` | `nph-dialog` |
| `nph-sidebar` | `nph-corner-action` | no `detail` | none |
| `nph-sidebar` | `nph-item-select` | `NphSidebarItemSelectDetail` | `nph-dropdown-menu` |
| `nph-sidebar-item` | `nph-item-select` | `NphDropdownMenuItemSelectDetail` | `nph-dropdown-menu` |
| `nph-split-button` | `nph-item-select` | `NphDropdownMenuItemSelectDetail` | `nph-dropdown-menu` |
| `nph-tree-select` | `nph-tree-toggle` | `NphTreeToggleDetail` | `nph-tree` |
| `nph-tree-select` | `nph-tree-load` | `NphTreeLoadDetail` | `nph-tree` |
| `nph-tree-table` | `nph-selection-change` | `NphDataTableSelectionChangeDetail` | `nph-data-table` |

## What it means for the owners

- **A global map holds one type per name.** `nph-close`, `nph-toggle` and `nph-item-select` exist in more than one element with different `detail`
  types, so a single entry cannot type all of them. P146 item 9 records the same reason for reading the events from the source.
- **Elements with no entry anywhere** (`nph-calendar`, `nph-notification` for `nph-action`, `nph-popconfirm`, the `nph-open` of `nph-context-menu`
  and the `nph-corner-action` of `nph-sidebar`) are typed as `Event` for a consumer that listens with `addEventListener`: a plain JavaScript, React or Vue consumer. An
  Angular consumer of `@iatec/nephos-angular` is not affected.
- **Options, for the owners to decide, none of them taken here:** declare the events with no entry; leave the global map as it is and document the type of each
  event in its sheet; or add a typed `addEventListener` overload per element, which has no global-name conflict.
- The guide `docs/consuming.md` says only what is true for every element: the events its component declares in `HTMLElementEventMap` are typed, and the outputs of the
  Angular directives always are.
