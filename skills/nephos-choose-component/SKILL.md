---
name: nephos-choose-component
description: Use when you must pick a Nephos component or block for a screen, or decide between two neighbors: button or split button, popover or popconfirm or dialog, select or combobox or radio, table or data table, toast or notification, badge or chip, tabs or stepper, sidebar or navigation menu, dialog or edit panel, and every block (page header, filter bar, paginated table, footer action bar, form section and the others). Gives the choice by intent, what not to pick, the nearest neighbor and the rule that separates them, and says when a piece does not exist so you never invent a tag.
---

# Choose a Nephos component or block

Answer in the language of the person you are talking to. This text is in English; tags, props and token names stay as written.

This skill answers one question: which piece, for this intent. It copies what each sheet says in `references/` (a summary and a full reference per piece) and adds no rule of its own. It does not teach the code of a framework and it does not choose tokens (use the skill `nephos-design-contract` for that). It adds no component, variant or state that a sheet does not hold.

## Read a piece before you use it
Each piece has two references: a summary, which is short and is the link in the tree below, and the full reference, which the summary links.
1. Choose with the summaries. Open the summary of the piece and of its nearest neighbors, and read "Use when", "Do not use when" and the hints. Do not open the full reference of a piece you are only comparing.
2. Read the variants, then the invalid combinations of the summary. A combination listed there is never written.
3. Before you write the tag of the piece you chose, open its full reference, linked at the top and at the end of the summary: it holds the constraint of each API entry, the accessibility and the tables of the manifest. It lists every attribute, property, event and slot the element has; a name not listed there does not exist.
4. If the sheet is silent on the case, say so. Do not guess a rule: apply the `GAP` procedure of `design.md` section 8, described in `nephos-design-contract`, and return the question.
## Pieces that do not exist

Sheets cite a few names that are not in the package, and a reference flags each one. Never write these tags:

- `nph-alert-dialog` is deferred. Use `nph-dialog` until it exists.
- `nph-link` does not exist. Navigation to another page is a link of the router of the framework, never a button (design.md §5, A13).
- `nph-input-file` does not exist yet. Use `nph-file-upload`.
- `nph-panel-menu` is not a piece of the package.

A piece the request needs and the tree does not offer is a gap (design.md §8): never invent a tag. Gaps that the sheets state today: a password or masked field (`nph-input`), a vertical stepper (`nph-stepper`), a time field (`nph-date-picker`), a conversation with the AI (`nph-ai-panel`), a list with infinite scroll or load more (`nph-paginated-table`), a text link inside a notification (`nph-notification`), a single file field (`nph-file-upload`), and a pending status color, because `status/pending` does not exist. The piece in parentheses is the closest one and goes in the `GAP` block as "What exists today".

## Blocks

A block is a web component with its own tag, its own import and its own wrappers in Angular, React and Vue, like any component. It is not a recipe: write the block tag, not the pieces it is made of. [blocks.md](references/blocks.md) lists every block with what it requires and its layout context; read it before you compose a screen. A cell there that says pending or not in code yet is an open point of the sheet: do not fill it in.

## Limits of evidence

A sheet is documentation. A piece whose `usage_evidence` says none, or that no approved screen consumes yet, is documented and tested, and it is not proven in an approved screen. Say so when you recommend it. [usage-evidence.md](references/usage-evidence.md) lists every piece with what its sheet says.

## The tree, by intent

Each line gives the piece, what it is for, and the nearest neighbor with the rule that separates them, as the sheet states it. The full index by what each piece solves is [index.md](references/index.md).

### Start an action

- [`nph-button`](references/summaries/components/nph-button.md): one clear action on the screen. Not for navigation to another page (a link of the router), not for a field error (`nph-field`), not for labeling a state (`nph-badge`).
- [`nph-split-button`](references/summaries/components/nph-split-button.md): one dominant action with a few variations of that same action. Not when there is no variation (`nph-button`), not for six actions or more or actions of equal weight (`nph-dropdown-menu` on an `nph-button`), not for unrelated actions (separate buttons).
- [`nph-dropdown-menu`](references/summaries/components/nph-dropdown-menu.md): the secondary actions of a screen or of an item, in a menu that opens from a visible button. Not for a form value (`nph-select`, `nph-checkbox` or `nph-switch` in the form).
- [`nph-context-menu`](references/summaries/components/nph-context-menu.md): the actions of the object under the pointer, opened at the right click, as a shortcut. Not for actions that open from a visible button (`nph-dropdown-menu`).
- [`nph-menubar`](references/summaries/components/nph-menubar.md): the command menus of an application in a horizontal bar, such as File, Edit and View. Not to go to another page (`nph-navigation-menu` or `nph-sidebar`), not for the frequent actions that stay in view (`nph-toolbar`), not for the few actions of one button (`nph-dropdown-menu`), not for the object under the pointer (`nph-context-menu`).
- [`nph-command`](references/summaries/components/nph-command.md): one place to run an action or go to a page by name, from the keyboard. Not to pick the value of a form field (`nph-combobox`), not for the actions of a button or of a row (`nph-dropdown-menu`).
- [`nph-toolbar`](references/summaries/components/nph-toolbar.md): the actions that apply to one area of the screen, in a single line. Not for a single action (`nph-button`), not to hold the actions that do not fit (`nph-dropdown-menu`, opened by More).
- [`nph-togglebutton`](references/summaries/components/nph-togglebutton.md): a button that holds on or off, in a toolbar. Not to fire an action (`nph-button`), not for a setting outside a toolbar with an immediate effect (`nph-switch`), not in a form where the choice goes with the submission (`nph-checkbox`).
- [`nph-toggle-group`](references/summaries/components/nph-toggle-group.md): several `nph-togglebutton` pieces on the same subject in a row, single or multiple selection; also to switch the view of the same list, such as table and cards. Not to fire actions (`nph-button`), not for a single option (`nph-togglebutton`), not outside a toolbar for a setting with an immediate effect (`nph-switch`).

### Enter data in a form

- [`nph-field`](references/summaries/components/nph-field.md): wraps the label, the control, the help and the error message of a field, and carries the error state. The error of a field always goes here, never in a notification. Not around a control that already brings its own visible name, such as a lone `nph-checkbox`.
- [`nph-label`](references/summaries/components/nph-label.md): names a control. Not for help or an error message (`nph-field`), not for emphasis in a paragraph.
- [`nph-input`](references/summaries/components/nph-input.md): a one-line value, such as a name, an email or a search. The error message and the help belong to `nph-field`.
- [`nph-textarea`](references/summaries/components/nph-textarea.md): a long text on several lines. Not for a one-line value (`nph-input`), not to pick among ready options (`nph-select` or `nph-combobox`).
- [`nph-rich-text-editor`](references/summaries/components/nph-rich-text-editor.md): multi-line text with simple formatting. Not for text with no formatting (`nph-textarea`), not for short text such as a name (`nph-input`).
- [`nph-input-otp`](references/summaries/components/nph-input-otp.md): a short code of known length, one cell per character. Not for free one-line text (`nph-input`).
- [`nph-date-picker`](references/summaries/components/nph-date-picker.md): a date field the person types or fills from a calendar panel, one date or a period. Not for a date grid that stays on the page with no field and no panel (`nph-calendar`), not for events over days (`nph-scheduler`).
- [`nph-slider`](references/summaries/components/nph-slider.md): a value or a range on a continuous scale of numbers. When the person often types exact numbers, turn on its inputs or use `nph-input`.
- [`nph-file-upload`](references/summaries/components/nph-file-upload.md): receives files in a form, with the list of files and the state of each upload. Its rows are `nph-file-upload-item`, which is read through this reference. A single-file field does not exist yet.
- [`nph-checkbox`](references/summaries/components/nph-checkbox.md): independent options, or one option turned on or off with its own text, sent with the form. Not when the options exclude each other (`nph-radio`).
- [`nph-radio`](references/summaries/components/nph-radio.md): one option in a small group that excludes the others, all visible. Not when more than one may be checked (`nph-checkbox`), not with more than five options (`nph-select`).
- [`nph-switch`](references/summaries/components/nph-switch.md): a setting turned on or off with an immediate effect. Not in a form when the choice only counts on submission (`nph-checkbox`), not in a toolbar among buttons (`nph-togglebutton`).
- [`nph-rich-option`](references/summaries/components/nph-rich-option.md): a form choice as a card with a title and a short explanation, with a checkbox, radio or switch at its start. Not for a simple list of choices with no explanation (`nph-radio` or `nph-checkbox`), not for more than five exclusive choices (`nph-select`, or `nph-combobox` above fifteen).

### Choose from a list of options

- [`nph-radio`](references/summaries/components/nph-radio.md): two to five options, all visible at once.
- [`nph-select`](references/summaries/components/nph-select.md): a closed list, pick one. Not for two to five options (`nph-radio`), not for more than fifteen options or when the person needs to search (`nph-combobox`), not to pick several (`nph-multi-combobox`).
- [`nph-combobox`](references/summaries/components/nph-combobox.md): typing filters a long list to pick one. Not for a short list without search (`nph-select`), not to pick several (`nph-multi-combobox`).
- [`nph-multi-combobox`](references/summaries/components/nph-multi-combobox.md): search a closed list and pick several, shown as chips in the field. Not to pick a single option (`nph-select` or `nph-combobox`), not for free text (`nph-input`).
- [`nph-tree-select`](references/summaries/components/nph-tree-select.md): a form field that opens a tree, for data in levels such as folders or departments. Not for a list with no levels (`nph-select` or `nph-combobox`).
- [`nph-option`](references/summaries/components/nph-option.md): the option of the lists of `nph-select`, `nph-combobox` and `nph-multi-combobox`. It is part of those lists.

### Open a layer over the page

- [`nph-dialog`](references/summaries/components/nph-dialog.md): a modal window that blocks the page until the person finishes or cancels a short task, or answers before going on. Also for the confirmation of a serious or irreversible action, with a danger button. To change one record while the list stays in view, the block `nph-edit-panel` (see Compose a section of a screen).
- [`nph-popover`](references/summaries/components/nph-popover.md): a title, a description and short controls anchored to a trigger, opened by click. Not as a list of commands (`nph-dropdown-menu`).
- [`nph-popconfirm`](references/summaries/components/nph-popconfirm.md): asks, anchored to a trigger, about a light action that can be undone. Not for a serious or irreversible action or one that needs a long explanation (`nph-dialog` with a danger button), not for a form or a setting (`nph-popover`), not for a light action undone right away (do it and offer Undo in `nph-notification`), not for a list of commands (`nph-dropdown-menu`).
- [`nph-hover-card`](references/summaries/components/nph-hover-card.md): a read-only preview of a link, opened by hover or focus. Not to put a button, a link or a field in it (`nph-popover`), not for a short text about an element (`nph-tooltip`), not for what must be answered first (`nph-dialog`).
- [`nph-tooltip`](references/summaries/components/nph-tooltip.md): a short balloon of complementary information on focus or hover. Not to put an action, a link or a field in the balloon (`nph-popover`).

### Give feedback and show status

- [`nph-notification`](references/summaries/components/nph-notification.md): a system message, inline in an area or as a toast, in a severity. Toast is for confirming an action or the end of a background task. Not for the error of a field (`nph-field`), not for what needs an answer before going on (`nph-dialog`).
- [`nph-toast-region`](references/summaries/components/nph-toast-region.md): places and stacks the toasts in a fixed region of the screen. To draw one toast, use `nph-notification` with placement toast inside the region. Not for a message tied to an area or a field (the inline `nph-notification`).
- [`nph-action-result`](references/summaries/blocks/action-result.md): a block, the result of an action on its own region, with the next step. Not for a short message that goes away while the person stays on the screen (`nph-notification`), not for no data (`nph-empty`), not for an action still running (`nph-progress`).
- [`nph-badge`](references/summaries/components/nph-badge.md): labels the state or category of an item, with no click. Not as a button (`nph-button`), not for an applied filter that can be removed (`nph-chip`).
- [`nph-chip`](references/summaries/components/nph-chip.md): an applied filter, a chosen value or a quick filter, with one action. Not for a system status with no action (`nph-badge`), not to run an action (`nph-button`).
- [`nph-progress`](references/summaries/components/nph-progress.md): how much of a long process is done. Not for a short wait with no value (`nph-spinner`), not as navigation between the steps of a flow (`nph-stepper`), not as an adjustment control (`nph-slider`).
- [`nph-spinner`](references/summaries/components/nph-spinner.md): the system is working and the wait has no set time, for example a save of a second or two. Not when the progress is known, and never the only sign of waiting.
- [`nph-skeleton`](references/summaries/components/nph-skeleton.md): holds the place of a content whose shape is known while it loads. Not when the shape is not known (`nph-spinner`), not for no content (`nph-empty`).
- [`nph-empty`](references/summaries/components/nph-empty.md): says why an area has no content and what to do. Not while the content loads (the loading state of the receiving piece, or `nph-skeleton`).

### Navigate

- [`nph-navigation-menu`](references/summaries/components/nph-navigation-menu.md): the main navigation in a horizontal bar. Not for actions on an object (`nph-dropdown-menu`). Not to show the page trail (`nph-breadcrumb`).
- [`nph-sidebar`](references/summaries/components/nph-sidebar.md): the main navigation of a product in a column on the left, with several levels. Its lines are `nph-sidebar-item`, `nph-sidebar-subitem` and `nph-sidebar-rail-button`; each is used inside the sidebar. Not for the tabs inside a page (`nph-tabs`), not for the actions of a button (`nph-dropdown-menu`), not for the top navigation (`nph-navigation-menu`), not for the page trail (`nph-breadcrumb`).
- [`nph-sidebar-item`](references/summaries/components/nph-sidebar-item.md): a first-level line of the lateral menu. Not as an action button (`nph-button`).
- [`nph-sidebar-subitem`](references/summaries/components/nph-sidebar-subitem.md): a second-level line inside an open group. Outside a group use `nph-sidebar-item`.
- [`nph-sidebar-rail-button`](references/summaries/components/nph-sidebar-rail-button.md): a line of the collapsed menu, where only the icon fits. In the expanded menu use `nph-sidebar-item`.
- [`nph-breadcrumb`](references/summaries/components/nph-breadcrumb.md): the path to the current page, with a way back up. It shows where the page is, not where the person can go (`nph-navigation-menu`).
- [`nph-tabs`](references/summaries/components/nph-tabs.md): switches the content of a section of the same page. Not to go from one page to another (`nph-sidebar` or `nph-breadcrumb`), not for steps in sequence (`nph-stepper`), not to switch the view of the same list (`nph-toggle-group`).
- [`nph-stepper`](references/summaries/components/nph-stepper.md): the steps of a process in order and where the person is. Not for views with no order (`nph-tabs`), not for how much is done with no named steps (`nph-progress`), not for the place in a hierarchy (`nph-breadcrumb`).
- [`nph-pagination`](references/summaries/components/nph-pagination.md): takes the person from one page of a long list to another. Not to filter or search the list, not to load more or scroll without end, not to move between the steps of a flow.
- [`nph-tree`](references/summaries/components/nph-tree.md): items in levels, such as folders and files, opened and closed by branch. Not for the main navigation menu of the product (`nph-sidebar`), not to show and hide a section (`nph-accordion`), not for data with columns (`nph-tree-table`).

### Show data and content

- [`nph-table`](references/summaries/components/nph-table.md): data the person reads and compares in rows and columns. To sort, select, filter or paginate use `nph-data-table`.
- [`nph-data-table`](references/summaries/components/nph-data-table.md): search, sort, select and act on records, with a toolbar, a bulk action bar and pagination. Not to only read and compare (`nph-table`), not for a parent and child hierarchy with the same columns at every level (`nph-tree-table`).
- [`nph-tree-table`](references/summaries/components/nph-tree-table.md): records with a parent and child hierarchy and the same columns at every level, loading children on demand. Not for a hierarchy with no data columns (`nph-tree`), not for data with no hierarchy (`nph-data-table`, or `nph-table` to only read).
- [`nph-paginated-table`](references/summaries/blocks/paginated-table.md): a block, one list of records with search, sortable columns, one status and one action per row, and pages. Not to only read and compare (`nph-table`), not for a hierarchy (`nph-tree-table`).
- [`nph-chart`](references/summaries/components/nph-chart.md): one measure across categories, over time or in parts of a whole. Not for exact values the person looks up (`nph-table`), not for one value against a goal (`nph-progress`).
- [`nph-calendar`](references/summaries/components/nph-calendar.md): a date grid that stays on the page, to pick a date or a period. Not for a date field in a form (`nph-date-picker`), not for events over days (`nph-scheduler`).
- [`nph-scheduler`](references/summaries/components/nph-scheduler.md): the calendar of a person or a group as events in several views. Not to choose a date in a form (the date picker), not for tasks with no time of day (a list or a table).
- [`nph-timeline`](references/summaries/components/nph-timeline.md): a list of events in order, to follow a process or the history of a record. It records what happened and does not navigate. Not to lead the person through steps they click (`nph-stepper`), not for a history read in columns (`nph-table`).
- [`nph-card`](references/summaries/components/nph-card.md): one surface for the content and the actions of one subject. Not to compare data in columns (`nph-table`), not to choose one among several (`nph-rich-option`), not for content that opens and closes (`nph-collapsible`), not for a layer over the page (`nph-popover`, `nph-hover-card` or `nph-dialog`).
- [`nph-collapsible`](references/summaries/components/nph-collapsible.md): opens and closes one block of content in place, such as advanced settings. Not for a floating layer (`nph-popover` or `nph-dropdown-menu`), not to switch between panels of the same level (`nph-tabs`).
- [`nph-accordion`](references/summaries/components/nph-accordion.md): a list of sections that open and close in place. Its items are `nph-accordion-item`, read through this reference. Not for a single section (`nph-collapsible`), not for sections of the same weight seen one at a time (`nph-tabs`).
- [`nph-carousel`](references/summaries/components/nph-carousel.md): a short sequence of slides of the same kind, one part at a time. Not to split a long list into pages (`nph-pagination`), not to switch between named sections (`nph-tabs`), not for the progress of a task (`nph-progress`).
- [`nph-image`](references/summaries/components/nph-image.md): the image of a product, file or content in an area of fixed size. Not for a person (`nph-avatar`), not as an icon (`nph-icon`), not as a button (`nph-button`).
- [`nph-avatar`](references/summaries/components/nph-avatar.md): who the person is, by the photo or the person icon. Not as an action icon (`nph-icon`).
- [`nph-avatar-stack`](references/summaries/components/nph-avatar-stack.md): several people in a short space, overlapping, with the count of who does not show. Not for a single person (`nph-avatar`).
- [`nph-icon`](references/summaries/components/nph-icon.md): an icon of the Nephos core. Not alone for an action with consequences (write a text label), and a missing icon is a gap to report.
- [`nph-kbd`](references/summaries/components/nph-kbd.md): a keyboard shortcut key beside what it triggers, static. Not when the piece must be clickable or take focus (`nph-button`).
- [`nph-separator`](references/summaries/components/nph-separator.md): a decorative line between sibling items or regions. Not to outline a field, not to space two blocks (the space tokens).
- [`nph-stack`](references/summaries/components/nph-stack.md): places pieces one below the other or side by side with a gap from the scale; it is the column and the row. Wrap a child in `nph-stack-item` with `weight` when it must grow. Not to give a block a surface (`nph-card`), not for columns that change with the screen size (`nph-grid`).
- [`nph-grid`](references/summaries/components/nph-grid.md): splits the width into the 12 columns, each `nph-grid-item` taking a number of them that changes with the window width. Not for the page margin or maximum width (the Shell block), not to stack in one direction (`nph-stack`).
- [`nph-resizable`](references/summaries/components/nph-resizable.md): gives more room to one of two or three neighbor contents by dragging the handle. Not to show or hide a side area (`nph-sidebar`), not to separate two contents without dragging (`nph-separator`).

### Compose a section of a screen with a block

Each block is a web component with its own tag. Open [blocks.md](references/blocks.md) for what each requires and where it lives.

- [`nph-page-header`](references/summaries/blocks/page-header.md): the title of the page, one h1, with the actions of the whole page. Not for the breadcrumb (it belongs to the shell), not for the search, filters and create action of a list (`nph-toolbar`), not for a section title (a heading in the section).
- [`nph-filter-bar`](references/summaries/blocks/filter-bar.md): search and filter a list of records, with a strip of applied filters and a filter panel. Not for a short filter of few fields (`nph-popover`).
- [`nph-paginated-table`](references/summaries/blocks/paginated-table.md): the list of records with search, sort, row action and pages, with the load error under the header. It is a set-up of `nph-data-table`.
- [`nph-empty-and-loading-states`](references/summaries/blocks/empty-and-loading-states.md): stands in place of the data of a list or area that has nothing to show: wait, nothing yet, nothing found, load failed. Not as a skeleton for an empty state (`nph-empty`), not for the loading of a single piece (its own loading state), not for a message that does not replace the data (`nph-notification`).
- [`nph-action-result`](references/summaries/blocks/action-result.md): the result of an action, with the next step and the order of the queue when there is one.
- [`nph-footer-action-bar`](references/summaries/blocks/footer-action-bar.md): closes a step or a form with one main action, Back and at most one secondary action. Not a replacement for `nph-toolbar`, not the footer of `nph-dialog`, never two main actions.
- [`nph-form-section`](references/summaries/blocks/form-section.md): a container with a header that names the subject and a slot with the fields of that subject. Not for a short form with one subject (the fields straight on the page), not to sum up a record with its own actions (`nph-card`).
- [`nph-summary-row-with-action`](references/summaries/blocks/summary-row-with-action.md): one setting with its current value and an action that opens a small editor inside the row. Not for an editable field of a form (`nph-form-section` with its fields), not for a title that opens a free content area (`nph-collapsible`).
- [`nph-collapsible-option-group`](references/summaries/blocks/collapsible-option-group.md): options few people change, kept out of the way in a group that starts closed. Not for sections of the same weight with one open at a time (`nph-accordion`).
- [`nph-validation-checklist`](references/summaries/blocks/validation-checklist.md): whether each requirement is met, as a read-only list of results or as a group of boxes the person checks. Not for a progress counter (`nph-progress`), not for the steps of a flow (`nph-stepper`).
- [`nph-document-upload`](references/summaries/blocks/document-upload.md): attach files to a document and give it a name and a type, inside a form section. Not for only the zone with no name and no type (`nph-file-upload` alone), not for files of a record outside a form (`nph-data-table`).
- [`nph-document-viewer`](references/summaries/blocks/document-viewer.md): the pages of a PDF inside the product, with its bar and its states. Only for PDF. The list of pages is `nph-page-thumbnails`.
- [`nph-page-thumbnails`](references/summaries/blocks/page-thumbnails.md): a strip with the thumbnail of each page, beside or below the document viewer, to move between pages. Not for a gallery of photos or products (`nph-image` in a list or `nph-carousel`), not for the page links of a table (`nph-pagination`).
- [`nph-draggable-item-palette`](references/summaries/blocks/draggable-item-palette.md): the field types to place on a document, dragged or inserted with a click, Enter or Space. Not for a general shortcut of the product (`nph-command`).
- [`nph-ai-panel`](references/summaries/blocks/ai-panel.md): the summary of one document made by an AI, inside the screen. It has no chat, history, question field, sources or rating.
- [`nph-app-launcher`](references/summaries/blocks/app-launcher.md): the panel from the apps button of the top bar that lists the apps of the suite. Not to list the actions of a screen (`nph-dropdown-menu`), not for the navigation of one app (`nph-sidebar`, `nph-navigation-menu` or `nph-tabs`).
- [`nph-top-bar`](references/summaries/blocks/top-bar.md): the strip at the top of the content of a signed-in screen, with the breadcrumb and the entity selector, the notifications and apps buttons and the account trigger; on the phone screen, the menu button, the title and the account trigger. It only triggers: the panels are other blocks. Not for the title and actions of the page (`nph-page-header`), not for the side menu (`nph-sidebar`).
- [`nph-app-grid`](references/summaries/blocks/app-grid.md): the body of the apps page, with the apps of the person as clickable cards, grouped by area or in one flat grid, and the loading, empty, no-result and error states. Not to change apps from inside another app (`nph-app-launcher`), not for the search and the filter of the page (`nph-filter-bar`).
- [`nph-folder-picker`](references/summaries/blocks/folder-picker.md): a modal dialog where the person chooses the folder of a document in a folder tree, when sending it (`Usar pasta`) or moving it (`Mover`), with the entity, the search and the new folder. Not for a form field that keeps a folder (`nph-tree-select`), not for one level of folders (`nph-select`).
- [`nph-shell`](references/summaries/blocks/shell.md): the frame of every working screen with the product navigation: the floating `nph-sidebar` in the `menu` slot, the `nph-top-bar` in the `top` slot, the content in the default slot, which scrolls on its own, and the `nph-footer-action-bar` in the `actions` slot, in four menu modes (open, collapsed, mobile drawer, top only), ready or loading, on the wide, medium and phone screens. Not for the content of the screen (the blocks go in the slot), not for a full-page error or a screen with no product navigation such as the login, not for empty, no permission or error (they are states of the content).
- [`nph-dashboard-with-cards-and-charts`](references/summaries/blocks/dashboard-with-cards-and-charts.md): the report page that sums up one period, with the Page header block, one period selector for the whole page with the time of the last update, indicator cards, chart cards and the Paginated table block of the period; each card loads, stays empty and fails on its own. Not for one number alone inside another screen (`nph-card` with `nph-chart`), not for a list the person filters and edits (`nph-paginated-table`), not for the page of a single chart.
- [`nph-participant-list`](references/summaries/blocks/participant-list.md): the list of the people who take part in a document or a folder, with the role of each one: who signs and in which order when sending a document, who has access and with which permission when sharing a folder, with the add field, the order switch, the row menu and the active person. Not for long lists with search, filter and bulk selection (`nph-data-table`), not to choose one person only (`nph-combobox`).
- [`nph-edit-panel`](references/summaries/blocks/edit-panel.md): change one record in a modal side panel with a footer of Cancel and Save. Not for a short task of one or two questions (`nph-dialog`), not for the filters of a list (`nph-filter-bar`).
