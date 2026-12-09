---
piece: folder-picker
level: block
status: active
solves: >-
  Lets the person choose the folder of a document in a folder tree, in a modal dialog over the
  screen, when sending a document (main action Use folder) or when moving it in the manage screen
  (main action Move), with the entity, the search and the tree, and with the loading, empty, error,
  access notice and new folder cases. The block lays the dialog out and asks the screen for data;
  the screen owns the folders, the results and the permissions.
use_when:
  - "To choose a target folder among many, three levels deep or more, without leaving the screen: the tree shows where each folder lives."
  - "Send: when the person changes the folder of a send, from the control of the send screen."
  - "Move: when the person moves a document to another folder, from the manage screen."
do_not_use_when:
  - "For a form field that keeps a folder: use nph-tree-select."
  - "For one level of folders: use a list, such as nph-select."
  - "As a tree loose on the page, or as the context menu of a folder."
  - "To build the control that opens the dialog, the send screen or the manage screen: they belong to the screen."
api:
  open:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The dialog is open. The screen sets it; the block sets it to false itself when the person closes
      the dialog (Cancel, the close button, Esc, or a confirmation that was not canceled). Opening it
      starts again from the initial folder: the choice is the initial folder, the search is empty and
      the creation row is closed.
  use:
    type: enum
    values: [send, move]
    required: false
    default: send
    reflects: true
    constraint: >-
      The Figma property `uso`. send is the default. move draws New folder here (with can-create) and
      disables the main action while the chosen folder is the current one (FP-PD2). Any other value
      emits console.error in development.
  heading:
    type: string
    required: true
    default: "empty"
    reflects: false
    constraint: >-
      The title of the dialog, already localized, such as `Trocar pasta` on send and `Trocar de pasta` on
      move. It is the name of the dialog (nph-dialog).
  description:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The sentence below the title, already localized: it names the default folder (send) or the
      current folder (move). It is the accessible description of the dialog.
  texts:
    type: object
    required: true
    default: "empty texts"
    reflects: false
    constraint: >-
      Property only. Every text the block draws, already localized: closeLabel, cancelLabel,
      confirmLabel (the verb of the main action, `Usar pasta` or `Mover`), entityLabel, searchLabel,
      searchPlaceholder, treeLabel, caption (the single caption of the dimmed folders), newFolderLabel,
      newFolderNameLabel, createLabel, emptyHeading and emptyDescription, noResultHeading and
      noResultDescription, branchErrorText and branchRetryText, loadErrorText and loadRetryText, and
      pathSeparator (a separator between the levels of a path; " › " when absent). The block writes no
      word of its own. A missing closeLabel, cancelLabel, confirmLabel, searchLabel, treeLabel or
      heading emits console.error in development, once.
  entities:
    type: array
    required: false
    default: "empty list"
    reflects: false
    constraint: >-
      Property only. The entities of the person, as a list of { id, label }. With more than one, the
      field `Entidade` is drawn at the top of the body (nph-field with nph-select). With one only, or none,
      the field is not drawn (the case `uma entidade só`).
  entity:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The id of the chosen entity; empty or unknown means the first of entities. Changing it through
      the field clears the search, the choice and the open branches and fires nph-folder-picker-entity;
      the screen then loads the folders of the new entity. The id in use is the entityId getter.
  folders:
    type: array
    required: true
    default: "empty list"
    reflects: false
    constraint: >-
      Property only. The nodes of the first level of the tree, as nph-tree takes them: { id, label,
      children, branch, disabled, loading, error }. Every folder goes to nph-tree as a branch, so the
      folder icon shows on every node (FP-PD17); children undefined is a branch the screen has not loaded,
      and children [] is a folder with no subfolder. A folder the person sees and cannot store in comes
      with disabled true: it is dimmed, takes focus and is not chosen, and nph-tree does not open it
      (FP-PD14). The list is replaced, never changed in place.
  results:
    type: array
    required: false
    default: "empty list"
    reflects: false
    constraint: >-
      Property only. The folders found by the search, as { id, path, disabled }, where path is the list
      of names from the first level down to the folder. Drawn in place of the tree while query has text,
      each as a leaf with its path joined by pathSeparator (FP-PD5, FP-PD17). The screen searches on the
      server, also in branches not loaded yet, and passes only folders the person sees.
  query:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      What is in the search field. Text turns the tree into the list of results; clearing it brings the
      tree back with the choice kept.
  selected:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The id of the chosen folder. On open the block sets it to initial-folder (FP-PD1); the person
      changes it, and nph-folder-picker-choose says so. The screen may set it too, which fires nothing,
      such as to choose the folder just created (FP-PD4). A dimmed folder is never chosen.
  expanded:
    type: array
    required: false
    default: "empty list"
    reflects: false
    constraint: >-
      Property only. The ids of the open branches. On open the block adds the ancestors of the initial
      folder and the folder itself when it is a branch, as soon as they are loaded. The person opens
      and closes; the block keeps the list.
  initial-folder:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The id of the default folder (send) or the current folder (move). It is chosen on open with its
      branch open (FP-PD1), the main action is disabled on it on move (FP-PD2), and the access notice is
      drawn only while the chosen folder is another one. Property: initialFolder.
  loading:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The first load of the tree: three loading rows of nph-tree, and the main action and New folder
      here disabled.
  load-error:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The first load failed: an nph-notification of severity error, with loadErrorText and the action
      loadRetryText, takes the place of the tree; the main action and New folder here are disabled; the
      action fires nph-folder-picker-retry. Property: loadError.
  searching:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The search is waiting for the answer: the loading rows take the place of the results.
  access-notice:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The sentence that says who loses or gains access, such as
      `Em Serviços, Administração não vê o documento.` (FP-PD6). The screen works it out and passes it. It is drawn, as an nph-notification of
      severity info, subtle, only while the chosen folder is valid and is not the initial one; empty
      draws nothing. Property: accessNotice.
  can-create:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The person manages folders. Only with use move, New folder here is drawn at the start of the footer
      (nph-button, primary ghost, plus icon). Property: canCreate.
  creating:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The creation row is open, in place of the search: nph-input named by newFolderNameLabel and Create
      (secondary solid). New folder here opens it, with the focus on the name; the first Esc inside the
      name closes it. The screen sets it back to false when the folder was created (FP-PD4).
  create-error:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The error of the creation, already localized (a repeated name, a failure): an inline error
      nph-notification below the creation row, and the name field invalid. Property: createError.
  create-busy:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The creation is being made: Create is in loading. Property: createBusy.
  slot-none:
    type: "no slot"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The block has no slot: the screen passes data and texts, so no piece of the dialog is written by the
      page. Everything sits in the shadow root of the block, which composes nph-dialog.
  nph-folder-picker-choose:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fires when the person chooses a folder, from the tree or from the results, with detail { id }.
      Bubbles and is composed. The screen may work out the access notice here.
  nph-folder-picker-entity:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fires when the person changes the entity, with detail { entityId }. The block has already cleared the
      search and the choice; the screen loads the folders of the entity.
  nph-folder-picker-search:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fires on each input of the search, with detail { query }, possibly empty. The block does not
      debounce; the screen does, and answers with results.
  nph-folder-picker-load:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fires when the person opens a branch that is not loaded, or tries again on its error row, with
      detail { id, retry }. The screen loads the children and replaces folders.
  nph-folder-picker-retry:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fires when the person tries again after the first load error; no detail.
  nph-folder-picker-create:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fires when the person asks to create a folder, with detail { parentId, name }: inside the chosen
      folder (FP-PD4). The screen creates it, opens it and chooses it, and reports an error in create-error.
  nph-folder-picker-confirm:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fires when the person confirms, with detail { folderId, entityId }. Cancelable: preventDefault
      keeps the dialog open. Not fired while the main action is disabled.
  nph-folder-picker-close:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fires when the dialog asks to close, with detail { source }: cancel, close-button, escape or confirm.
      Cancelable (preventDefault keeps it open) except after a confirmation. The nph-open-change of the
      inner nph-dialog also crosses the block, and says that the entry or the exit finished.
  focusFirstField:
    type: method
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Moves the focus to the first field of the body: the entity, or the search with one entity only. The
      dialog already does it on open.
variants:
  use:
    axis: behavior
    choose_when: "send when the person changes the folder of a send; move when the person moves a document in the manage screen."
    do_not_combine_with:
      - "can-create with use send: New folder here is drawn only on move."
  screen:
    axis: appearance
    choose_when: "Wide and medium from 768 px of window up, the dialog up to layout/dialog-md with the buttons in a row; phone below 768 px, the buttons stacked in full width, the main action on top. Below 768 px the fields and the buttons are large. The block reads the window itself, because the dialog does."
    do_not_combine_with: []
  content:
    axis: structure
    choose_when: "items by default; search with result, no result, first load, empty, branch error, first load error, access changes, one entity only and creating a folder are told by the data the screen passes."
    do_not_combine_with:
      - "loading with load-error: the error wins and the tree is not drawn."
states:
  default:
    token: "color/dialog over overlay/scrim, space/stack between the parts of the body"
    changes_for_user: "The window with the entity, the search, the tree and, when a folder is dimmed, the single caption."
  loading:
    token: "nph-tree loading rows"
    changes_for_user: "Skeleton rows in place of the folders; the main action is disabled."
  empty:
    token: "nph-empty of nph-tree"
    changes_for_user: "`Nenhuma pasta ainda`, or, in a search, `Nenhuma pasta encontrada`; the main action is disabled with no folder."
  branch-error:
    token: "tree/error-icon-foreground"
    changes_for_user: "The error row inside the branch, with Try again."
  load-error:
    token: "notification/error-surface, notification/error-border"
    changes_for_user: "The notification in place of the tree; the main action and New folder here are disabled."
  access-changes:
    token: "notification/info-surface, notification/info-border"
    changes_for_user: "A sentence below the caption that says who loses or gains access."
  creating:
    token: "input/*, button/secondary-solid-background"
    changes_for_user: "The name field and Create take the place of the search."
business_rules:
  - "The dialog is modal and the screen behind it is inert (nph-dialog). The veil does not close it (P123, item 1)."
  - "On open the choice is the initial folder with its branch open; on move the main action is disabled while the chosen folder is the current one (FP-PD1, FP-PD2)."
  - "The main action is disabled with no valid folder: on the first load, when there is no folder, on the first load error, with a dimmed folder, and on move on the current folder."
  - "A click or Enter on a folder chooses it. A dimmed folder takes focus and is not chosen; it does not open (FP-PD14)."
  - "Changing the entity clears the search and the chosen folder; the screen loads the folders of the new entity."
  - "Search: while query has text the tree becomes the list of folders found, each with its path. Clearing it brings the tree back with the choice kept, and a folder chosen in the list opens its branches in the tree."
  - "The access notice appears only when the access of the chosen folder differs from the initial folder, and goes away when the choice goes back."
  - "New folder here exists only on move and only for a person who manages folders. Create makes the folder inside the chosen one."
  - "The footer is the one of nph-dialog: New folder here first, then Cancel and the main action, which comes last in the DOM; below 768 px it stacks with the main action on top."
  - "Above layout/dialog-max-height only the body scrolls; the entity and the search scroll with the tree (FP-PD10, FP-PD11)."
  - "The block loads nothing: it asks the screen with events and draws what the screen passes. Nothing the person sees is written by the block."
domain_errors: []
tokens:
  window: [color/dialog, radius/overlay, elevation/modal, space/overlay-padding, layout/dialog-md, layout/dialog-max-height]
  body_width: layout/dialog-content-md
  between_parts: space/stack
  creation_row_gap: space/inline
  caption: [text/caption, color/muted-foreground]
  large_controls_below_md: control/height-large
ai_hints:
  - "Use nph-folder-picker to choose a folder in a tree in a dialog: send it with use send and move it with use move."
  - "Pass folders, entities, results and texts; listen to nph-folder-picker-load, -search, -entity, -create and -confirm, and answer by replacing folders and results."
  - "Set initial-folder to the default folder (send) or the current folder (move) and name it in the description."
  - "Mark a folder the person cannot store in with disabled true and give the single caption in texts."
  - "Pass access-notice only as a sentence about who loses or gains access; the block draws it only off the initial folder."
  - "Do not use it as a form field: that is nph-tree-select."
accessibility:
  semantics: "The dialog is a native dialog opened as modal, named by the title and described by the description (nph-dialog). The tree is a tree named by texts.treeLabel, each folder a treeitem with its level and position (nph-tree)."
  accessible_name: "The tree needs a name: texts.treeLabel. The search carries texts.searchLabel and the name of the new folder texts.newFolderNameLabel; the entity field has a visible label; the close button is named by texts.closeLabel."
  keyboard:
    - "Tab and Shift+Tab move through the entity, the search, the tree and the footer, and never reach the screen behind."
    - "One Tab stop in the tree, the chosen folder or the first one; the arrows, Home, End, the asterisk and a letter move the focus; Enter and Space choose. A dimmed folder takes focus and is not chosen."
    - "Esc asks to close with no change; with a tooltip open the first Esc closes the tooltip; with the entity list open the first Esc closes the list; in the name of a new folder the first Esc closes the creation row."
  focus: "On open, the first field of the body: the entity or, with one entity only, the search. On close, back to the control that opened the dialog. New folder here moves the focus to the name field and back to the button when the row closes."
  contrast: "From the pieces: title 19.23:1 light and 6.68:1 dark on color/dialog, description and caption 8.07:1 and 4.69:1, folder label 21:1 and 6.68:1, measured in Figma. The label of a dimmed folder is exempt, as inactive. Screen reader, zoom and forced colors were not verified in Figma."
  color_alternative: "The chosen folder has a background and a bar; the dimmed one has the caption in text; the error and the access notice have an icon and a sentence."
invalid_combinations:
  - "The reason in the label of a dimmed folder: the text sits at 50% and does not reach 4.5:1; use the name only and the single caption."
  - "`OK` or `Selecionar` in the main action: use `Usar pasta` on send and `Mover` on move."
  - "The main action enabled when the folders did not load."
  - "A fixed access notice: it is drawn only when the access changes."
  - "A tree with no texts.treeLabel: it has no name and warns in development."
relations:
  combines_with: [nph-dialog, nph-field, nph-select, nph-option, nph-input, nph-tree, nph-button, nph-notification, nph-separator, nph-icon]
  parents: []
  children: [nph-dialog, nph-field, nph-select, nph-input, nph-tree, nph-button, nph-notification]
  complements_block: []
  appears_in: []
  requires:
    - "nph-dialog for the window"
    - "nph-field with nph-select for the entity"
    - "nph-input for the search and the name of the new folder"
    - "nph-tree in single selection for the folders"
    - "nph-button for the actions, the close and New folder here"
    - "nph-notification for the first load error and the access notice"
    - "nph-separator for the lines"
  acceptable_variations:
    - "send or move"
    - "the screen: wide, medium or phone"
    - "with or without the entity (one entity only)"
    - "with or without New folder here (only on move, only for a person who manages folders)"
    - "the access notice only when the access changes"
  layout_context: "Over any screen, with the overlay/scrim veil below; the screen stays inert until the dialog closes. On send it opens from the control Trocar pasta of the send screen; in the manage screen, from Mover of a document."
  composition_goal: "Let the person choose a folder among many, three levels deep or more, without leaving the screen."
anti_patterns:
  - "Using it as a form field that keeps a folder (that is nph-tree-select)."
  - "Writing the reason in the label of a dimmed folder."
  - "Using `OK` or `Selecionar` in the main action."
  - "Enabling the main action when the folders did not load."
  - "Showing the access notice all the time."
  - "Showing the entity field with one entity only."
  - "Overriding nph-dialog or nph-tree in the block."
sources:
  design_md: "design.md, color/dialog, radius/overlay, elevation/modal, space/overlay-padding, space/stack, space/inline, layout/dialog-md, layout/dialog-max-height, layout/dialog-content-md, text/caption, color/muted-foreground, control/height-large and the md breakpoint of tokens_breakpoint"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-12-08, task DSA-196; pending decisions FP-PD1 to FP-PD17"
  tests: "packages/web-components/src/blocs/nph-folder-picker/nph-folder-picker.test.ts"
  usage_evidence: "Signature prototype: the send and manage screens (reference of use and function only)"
  storybook: "packages/web-components/src/blocs/nph-folder-picker/nph-folder-picker.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 1240:24158, Root 2847:6270, documentation 2131:5846, Annex 2131:5849 and COMPONENT_SET 2847:6475"
---
# folder-picker
The element is `nph-folder-picker`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other.
## Function
**The problem it solves:** a document lives in a folder, and the person has to choose that folder
without leaving the screen: when sending a document, the folder of the send; in the manage screen, the
target of a move.
**When to use:**
- To choose a target folder among many, three levels deep or more.
- Send: when the person changes the folder of a send. Move: when the person moves a document.
**When NOT to use:**
- For a form field that keeps a folder: `nph-tree-select`.
- For one level of folders: a list, such as `nph-select`.
- As a tree loose on the page or as the context menu of a folder.
## Variants
**By use:** `send` (the main action `Usar pasta`) and `move` (`Mover`, with `Nova pasta aqui`).
**By appearance:** the screen. Wide and medium from 768 px of window up; phone below it, with the
buttons stacked and the fields and buttons large.
**By content:** items, search with result, no result, first load, empty, branch error, first load error,
access changes, one entity only and creating a folder, told by the data the screen passes.
**By size:** `not_applicable`; the window is `nph-dialog` size `md`. **By density:** `not_applicable`.
**Do not combine with:** `can-create` on `send`.
## States
| State | Token | What changes for the person |
|---|---|---|
| Default | `color/dialog` over `overlay/scrim`, `space/stack` | The entity, the search, the tree and the caption |
| Loading | `nph-tree` rows | Skeleton rows; the main action is disabled |
| Empty | `nph-empty` | `Nenhuma pasta ainda` or `Nenhuma pasta encontrada`; the main action is disabled with no folder |
| Branch error | `tree/error-icon-foreground` | The error row inside the branch, with `Tentar de novo` |
| First load error | `notification/error-*` | The notification in place of the tree; the main action and `Nova pasta aqui` are disabled |
| Access changes | `notification/info-*` | A sentence that says who loses or gains access |
| Creating | `input/*`, `button/secondary-solid-background` | The name and `Criar` in place of the search |
**Feedback and focus:** hover, focus, disabled and loading belong to the pieces. The dialog moves the
focus on open and gives it back on close; the block moves it only into the creation row and back.
**Business rule the piece carries:**
- The choice on open is the initial folder with its branch open; on move the main action is disabled on
  the current folder.
- The main action is disabled with no valid folder.
- A dimmed folder takes focus, is not chosen and does not open.
- Changing the entity clears the search and the choice.
- The access notice shows only when the access changes.
- The block loads nothing and writes no word.
**Domain error states:** the first load error, the error of a branch and the error of creating a folder,
each told by the screen.
**Provisional decisions:** FP-PD1 to FP-PD17 in the task DSA-196. The code follows the recommended or the
drawn behavior until the deciders answer; a change goes back to this spec. In code, FP-PD1, FP-PD2 and
FP-PD5 to FP-PD6 follow the recommendation; FP-PD3 needs no change to `nph-dialog` (the footer slot takes
`Nova pasta aqui` first, with an auto margin on the wide and medium screens); FP-PD4 is split between
the block (the row, the event) and the screen (the folder, its choice); FP-PD7 to FP-PD10, FP-PD15 and
FP-PD16 stay as `nph-dialog` and `nph-tree` draw them; FP-PD11 is the maximum height with the body that
scrolls; FP-PD12 has no depth limit in the block; FP-PD14 and FP-PD17 are the provisional behavior of
the task (the dimmed folder does not open; every folder is a branch in the tree and a leaf in the
results). The interface (FP-PD13) is the one in `api` above.
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | Native modal dialog named by the title and described by the description; the tree is a `tree` with `treeitem`s |
| Accessible name | The tree by `texts.treeLabel`; the search and the name of the new folder by their labels; the close by `texts.closeLabel` |
| Keyboard and focus | Tab stays in the dialog; one Tab stop in the tree with the APG keys; a dimmed folder takes focus and is not chosen; Esc closes the tooltip, the entity list or the creation row first |
| Contrast | From the pieces, measured in Figma; the label of a dimmed folder is exempt |
| Alternative to color | The chosen folder has a background and a bar; the dimmed one has the caption; errors have an icon and a sentence |
| Touch target | Below 768 px fields and buttons are `control/height-large`; the close and the tree row keep the size of their pieces (FP-PD8, FP-PD15) |
| Announcement | None of its own; the notifications are read as the piece reads them |
## Relations
**Combines with:** `nph-dialog`, `nph-field`, `nph-select`, `nph-option`, `nph-input`, `nph-tree`,
`nph-button`, `nph-notification`, `nph-separator`, `nph-icon`.
**What is the parent:** none; it opens over any screen.
**What is the child:** `nph-dialog` with the pieces above.
**Which block this piece complements:** none.
**Appears in the layouts:** over any screen.
**Requires:** `nph-dialog`, `nph-field` with `nph-select`, `nph-input`, `nph-tree` in single selection,
`nph-button`, `nph-notification` and `nph-separator`.
**Acceptable variations:** send or move; wide, medium or phone; with or without the entity; with or
without `Nova pasta aqui`; the access notice only when the access changes.
**Layout context:** over any screen, with the `overlay/scrim` veil below; the screen stays inert until the
dialog closes. On send it opens from `Trocar pasta`; in the manage screen, from `Mover` of a document.
**Composition goal:** let the person choose a folder among many, three levels deep or more, without leaving
the screen.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Window | `color/dialog`, `radius/overlay`, `elevation/modal`, `space/overlay-padding`, `layout/dialog-md`, `layout/dialog-max-height` (of `nph-dialog`) |
| Width of the body | `layout/dialog-content-md` |
| Between the parts of the body | `space/stack` |
| Creation row | `space/inline`; the error `space/stack-snug` below it |
| Caption | `text/caption`, `color/muted-foreground` |
**Usage restrictions:** the block has no token layer. The pieces bring their own tokens by instance. No
token is created or changed.
**AI hints:**
- Pass the data and the texts; answer the events by replacing `folders` and `results`.
- Set `initial-folder` and name it in the description.
- Mark the folders the person cannot store in with `disabled`.
- Do not use it as a form field.
## Examples
**Recommended case:** send on the wide screen; the description names the default folder and the chosen
folder is marked in the tree.
**Alternative case:** move with the creation row, opened by `Nova pasta aqui`, in place of the search; or the
phone, with large fields and buttons stacked in full width, the main action on top.
## Anti-patterns
- **Do not write the reason in the label of a dimmed folder** — the single caption explains.
- **Do not use `OK` or `Selecionar`** — the main action says `Usar pasta` or `Mover`.
- **Do not enable the main action when the folders did not load.**
- **Do not show the access notice all the time.**
- **Do not draw the entity with one entity only.**
- **Do not override `nph-dialog` or `nph-tree` inside the block.**
## Sources and decisions
- **The repository `design.md`:** the tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on
  2026-12-08 (task DSA-196); FP-PD1 to FP-PD17 pending.
- **Tests:** `packages/web-components/src/blocs/nph-folder-picker/nph-folder-picker.test.ts`.
- **Usage evidence:** Signature prototype, send and manage screens.
- **Storybook:** `packages/web-components/src/blocs/nph-folder-picker/nph-folder-picker.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `1240:24158`, documentation `2131:5846`, Annex
  `2131:5849`, set `2847:6475`.
