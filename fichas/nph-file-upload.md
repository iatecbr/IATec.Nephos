---
piece: nph-file-upload
level: component
status: active
solves: >-
  Receives files in a form, by the button or by drag and drop, and shows each file in a list right
  below the zone with the state of its upload, so the person sees what is accepted before choosing and
  what happened to each file after.
use_when:
  - "A form where the person attaches several files to a record and reviews the list before saving."
  - "The field accepts several files and the person needs to see, before choosing, the formats, the size and the number accepted: write them in the rule."
  - "The files are the center of the section: the default format."
  - "The zone shares the form with other fields: the compact format, in a container of 668 px or more."
  - "Upload together with the form is the common path: the item in ready."
  - "Each file is worth on its own, with no save button: the automatic upload, where the page sets the item to uploading as soon as the file arrives."
  - "Show the files already saved as done items, with the name as a link that opens the file."
do_not_use_when:
  - "For one file only: use the single file field (nph-input-file), not this zone."
  - "To show the files of a record outside the form, in table columns: that is a composition with nph-data-table."
  - "To show the error only by the color of the zone: the rule becomes the reason, with the circle-xmark."
  - "To use the compact size on the button or on the remove button: use default or large, as the rest of the form."
  - "To ask for a web address, to confirm a removal or to show an extra state for a server error: they are outside the component."
  - "To make the whole zone a button: the trigger is the Choose files button; the zone takes no focus."
api:
  files:
    type: array
    required: false
    default: "empty list"
    reflects: false
    constraint: >-
      Property only, and the page owns it: the zone keeps no list, sends nothing over the network and
      has no form association. The files, in order, as a list of { id, name, size, format, kind,
      status, progress, reason, href, thumbnail, file }. id (unique) and name are required. status is
      ready (default, the upload happens together with the form), uploading, sent, error or done (the
      file is already saved). An uploading entry needs progress from 0 to 100. size is in bytes and
      format falls back to the extension of the name, in capitals. kind is file or image, and an image
      when the file is one. reason is the text of the error, already localized. href opens a done
      file; it takes http, https, blob or a relative address. thumbnail is the address of the picture
      of an image kind; without it, and with a file that is an image, the zone makes it, 64 by 64 with
      a centered crop, and gives it back when the entry leaves. An empty list draws only the zone. A
      value that is not a list, an entry without id or name, a repeated id, a status or kind outside
      the list, an uploading entry without progress, or an unsafe href draws nothing and emits
      console.error in development, one per cause.
  format:
    type: enum
    values: [default, compact]
    required: false
    default: default
    reflects: true
    constraint: >-
      The Figma property `formato`. default stacks the icon, the phrase, the button and the rule,
      centered. compact puts everything in one row and only applies when the zone is at least 668 px
      wide, read from the zone and not from the window; below that the zone uses the default format and
      never breaks into lines. Reflects because the internal CSS selects the layout by it. A value
      outside the list draws nothing and emits console.error in development.
  accept:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The types the zone accepts, written as the native file field writes them: an extension such as
      .pdf, a group such as image/* or a type such as image/png, separated by commas. It goes to the
      file picker and it also checks what is dropped. Empty accepts every type.
  max-size:
    type: number
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The largest size of a file, in bytes. The property is maxSize. A file above it is reported with
      the reason size. Not a positive number draws nothing and emits console.error in development.
  max-files:
    type: number
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The most files in the list. The property is maxFiles. The zone goes to the limit state when the
      list reaches it, and what the person chooses beyond the room left is reported with the reason
      count. Not a positive number draws nothing and emits console.error in development.
  disabled:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The whole zone at file-upload/disabled-opacity, with a real disabled on the button and on the
      buttons of the items. Disabled wins over error, limit and dragging, which leave no border and no
      background; the items go back to the ready look and the name of a done file is no link. Written
      by nph-field.
  error:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The reason of an error of the zone, already localized, such as the type that is not accepted.
      Filled in, the zone goes to the error state: the reason takes the place of the rule, with the
      circle-xmark, and the background and the border go to the error colors. The zone never turns red
      without a reason. The page empties it when the problem is solved.
  size:
    type: enum
    values: [default, large]
    required: false
    default: default
    reflects: false
    constraint: >-
      The size of the form, for the Choose files button and for the remove button and Try again of the
      items. compact is never valid: the target would be lower than the sibling fields. A value
      outside the list draws nothing and emits console.error in development.
  label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The accessible name of the group the zone is, written by nph-field. Empty, the zone has no role.
  description:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The accessible description, written by nph-field: the help text, or the message of the field
      when it is invalid. It describes the group of the zone and is never drawn.
  invalid:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      Written by nph-field. With a reason to say, the message of the field in description, the zone
      goes to the error state and says it; without one it stays as it is: the zone never turns red
      without a reason. The reason shows once, in the zone: nph-field draws no error line under the
      zone (the static nphFieldShowsError of the class, P127), and the message keeps describing the
      group.
  required:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      Written by nph-field. It reflects and has no effect of its own: the asterisk belongs to the label
      of the field, and aria-required is not valid on a group.
  prompt:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The phrase of the zone, such as Drag files here or. Already localized.
  button-text:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The text of the button, such as Choose files, and its accessible name. The property is
      buttonText. Already localized. Without it the button has no name and the zone warns once in
      development.
  dragging-text:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The phrase while files are being dragged over the zone, such as Drop to add the files. The
      property is draggingText.
  rule:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The formats, the maximum size and the limit in one line, such as PDF, PNG or JPG · up to 5 MB · up
      to 5 files. The person sees it before choosing.
  limit-text:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The phrase on the limit state, such as Limit of 5 files reached. The property is limitText.
      Without it the zone keeps the prompt and warns once in development.
  limit-rule:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The rule on the limit state, which says how to free space, such as Remove a file to add another.
      The property is limitRule.
  uploading-text:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The status of an uploading item, with the marker {progress}, such as Uploading · {progress}%.
      The property is uploadingText.
  sent-text:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The status of a sent item, such as Sent. The property is sentText.
  done-text:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The status of a done item, such as Saved. The property is doneText.
  retry-text:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The text of the Try again button of an item with an error. The property is retryText.
  remove-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The accessible name of the remove button, with the marker {name} filled in with the file name,
      such as Remove {name}. The property is removeLabel. Without it the button is named by the file
      name alone.
  cancel-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The accessible name of the same button while the file is uploading, with {name}, such as Cancel
      upload of {name}. The property is cancelLabel.
  added-text:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The message of the live region for the files added, with {count}, such as {count} files added.
      The property is addedText.
  sent-announcement:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The message for a file that was sent, with {name}, such as {name} sent. The property is
      sentAnnouncement.
  error-announcement:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The message for a file that failed, with {name} and {reason}, such as Error: {name} not sent.
      {reason}. The property is errorAnnouncement.
  removed-announcement:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The message for a file that was removed, with {name}, such as {name} removed. The property is
      removedAnnouncement.
  nph-file-upload-add:
    type: event
    required: false
    default: "not_applicable"
    reflects: false
    constraint: >-
      Fires when the person chooses files in the picker or drops them, with at least one file, with
      detail { files, rejected }. files are the File objects that pass the accept, max-size and
      max-files rules; rejected are the others, each as { file, reason } with the reason type, size or
      count, checked in that order. It bubbles and is composed. Setting files from code fires nothing.
      The zone changes no list and no state by itself: the page adds the accepted files to files,
      shows a file above the size as an entry in error with its reason, and says the others in error.
  nph-file-upload-remove:
    type: event
    required: false
    default: "not_applicable"
    reflects: false
    constraint: >-
      Fires when the person activates the remove button of an item, with detail { id, cancel }; cancel
      is true while the file is uploading. It bubbles and is composed. The zone removes nothing: the
      page takes the entry out of files, and only then the focus moves.
  nph-file-upload-retry:
    type: event
    required: false
    default: "not_applicable"
    reflects: false
    constraint: >-
      Fires when the person activates Try again, with detail { id }. It bubbles and is composed. The
      page sends the file again and sets the entry to uploading.
  nph-file-upload-item:
    type: string
    required: false
    default: "not_applicable"
    reflects: false
    constraint: >-
      The second tag of the piece, the row of one file, which the zone draws for each entry and which
      also works alone, as the row of a list of saved files. It takes name, status, kind, format, bytes
      (the size in bytes), progress, reason, href, thumbnail, size, disabled, file-id and the texts
      uploading-text, sent-text, done-text, retry-text, remove-label and cancel-label. It fires
      nph-file-upload-remove and nph-file-upload-retry and has the methods focusRemove and
      focusRetry.
variants:
  format:
    axis: appearance
    choose_when: "default when the files are the center of the section; compact when the zone shares the form with other fields, in a container of 668 px or more."
    do_not_combine_with: ["compact in a container narrower than 668 px: the zone uses the default format there"]
  state:
    axis: state
    choose_when: "empty is the rest; hover and focus come from the button; dragging while files are over the zone; error when the zone has a reason to say; limit when max-files is reached; disabled when the field is off."
    do_not_combine_with: ["error or limit with disabled: disabled wins", "error with no reason"]
  item-status:
    axis: state
    choose_when: "ready when the upload happens together with the form; uploading with the percentage; sent when the upload ended; error with the reason and Try again; done for a file already saved, with the name as a link."
    do_not_combine_with: ["uploading with no progress", "an item state for a server error: it is outside the component"]
  item-kind:
    axis: appearance
    choose_when: "file, with the file-lines icon in a box, for any document; image, with the thumbnail, for a picture."
    do_not_combine_with: ["an icon per extension: the type is already written in the name"]
  size:
    axis: size
    choose_when: "default or large, the size of the rest of the form, for the button and the remove button."
    do_not_combine_with: ["compact"]
states:
  empty:
    token: "file-upload/background, file-upload/border, file-upload/border-width, file-upload/radius, file-upload/icon-foreground, file-upload/foreground, file-upload/muted-foreground"
    changes_for_user: "The rest: a dashed border, the cloud icon in light, the phrase, the Choose files button and the rule that says what is accepted."
  hover:
    token: "the tokens of nph-button, file-upload/icon-foreground"
    changes_for_user: "The pointer over the button paints the button and turns the zone icon solid. The border does not change, and away from the button the zone does not react."
  focus:
    token: "the focus tokens of nph-button, file-upload/icon-foreground"
    changes_for_user: "The keyboard focus on the button shows the ring on the button and turns the icon solid. The zone takes no focus."
  dragging:
    token: "file-upload/background-dragging, file-upload/border-dragging, file-upload/icon-foreground-dragging, file-upload/foreground-dragging"
    changes_for_user: "The brand colors, the phrase Drop to add the files and the solid icon. The button leaves with its place kept, so the height does not change."
  error:
    token: "file-upload/background-error, file-upload/border-error, file-upload/icon-foreground-error, file-upload/error-foreground, file-upload/error-gap"
    changes_for_user: "The error colors, and the reason in place of the rule, with the circle-xmark. The button stays, so the person can try again."
  limit:
    token: "file-upload/background-limit, file-upload/border-limit, file-upload/icon-foreground-limit, file-upload/muted-foreground"
    changes_for_user: "The warning colors, the phrase that says the limit, the rule that says how to free space and a disabled button."
  disabled:
    token: "file-upload/disabled-opacity"
    changes_for_user: "The whole zone is dimmed, with a real disabled on the button. No state border and no state background."
  item:
    token: "file-upload-item/background, file-upload-item/border, the -uploading, -success, -error and -done variants of both, file-upload-item/border-done-hover, file-upload-item/focus-border, file-upload-item/focus-halo"
    changes_for_user: "Each upload status has its own background and border, an icon and a text. A done item underlines the name and changes the border on hover, and the ring draws the whole row on focus."
business_rules:
  - "The zone is controlled: the page owns the list, sends the files and sets the status of each one. The zone keeps no list, sends nothing over the network and has no form association."
  - "The trigger is a real nph-button inside the zone. The whole zone is not a button and takes no focus. Dragging is never the only way: the button is the alternative (WCAG 2.5.7)."
  - "The compact format only applies in a container of at least 668 px, read from the zone. Below that the zone uses the default format and never breaks into lines."
  - "The zone state follows a precedence: disabled, dragging, error, limit, empty. The zone never turns red without a reason, and the reason is in the zone, in the place of the rule."
  - "The validation runs in the zone: the type, then the size, then the room left by max-files. The zone tells the page the reason of each rejected file; the page decides what to show."
  - "A file above the maximum size goes to the list as an item in error with the reason in text; a type that is not accepted and a limit that is passed are said by the zone in error."
  - "An item in ready is an upload together with the form; automatic upload is the page setting uploading at once."
  - "The remove button is in every item state and is named with the file name: Remove X, or Cancel upload of X while uploading. After a removal the focus goes to the remove button of the next item, then of the previous one, then to the button; after Try again it goes to the remove button of the same item."
  - "One aria-live polite region of the piece announces what was added, sent, failed and removed, by comparing the list before and after. Nothing is announced on the first render, and a file that arrives done is not added. The progress stays in the visible text and in the progressbar of the item, with no announcement per percent."
  - "Every text comes from the consumer, already localized: the piece writes no word of its own."
  - "The list has no scroll of its own: it grows downward and scrolls with the page, up to the limit of files of the rule."
domain_errors:
  - "A file whose type is not accepted: the zone reports it with the reason type, and the page says it in error."
  - "A file above max-size: the zone reports it with the reason size, and the page adds it as an item in error with the reason."
  - "More files than max-files: the zone reports the extra ones with the reason count, and the page says it in error."
  - "A file that failed to upload: the page sets the entry to error with the reason; the item offers Try again."
  - "A files that is not a list, an entry without id or name, a repeated id, a status or kind outside the list, an uploading entry without progress, an unsafe href, a format or size outside the list, or a max-size or max-files that is not a positive number: the zone draws nothing and emits console.error in development, one per cause."
  - "A text the zone or the item needs and the page did not give, a done item without href and an item in error without reason draw anyway and warn once in development, because the texts may arrive after the first render."
tokens:
  zone: "file-upload/background, file-upload/border, file-upload/border-width, file-upload/border-style, file-upload/radius, file-upload/padding, file-upload/gap, file-upload/disabled-opacity"
  zone_states: "file-upload/background-dragging, file-upload/background-error, file-upload/background-limit, file-upload/border-dragging, file-upload/border-error, file-upload/border-limit"
  compact: "file-upload/padding-compact-block, file-upload/padding-compact-inline, file-upload/gap-compact, file-upload/gap-text-compact"
  icon: "file-upload/icon-size, file-upload/icon-foreground, file-upload/icon-foreground-dragging, file-upload/icon-foreground-error, file-upload/icon-foreground-limit"
  text: "file-upload/foreground, file-upload/foreground-dragging, file-upload/muted-foreground, file-upload/error-foreground, file-upload/error-gap"
  list: "file-upload/list-gap"
  item_surface: "file-upload-item/background, file-upload-item/border, file-upload-item/background-uploading, file-upload-item/border-uploading, file-upload-item/background-success, file-upload-item/border-success, file-upload-item/background-error, file-upload-item/border-error, file-upload-item/background-done, file-upload-item/border-done, file-upload-item/border-done-hover, file-upload-item/border-width, file-upload-item/radius"
  item_focus: "file-upload-item/focus-border, file-upload-item/focus-halo, file-upload-item/focus-border-radius, file-upload-item/focus-halo-radius, focus/ring-width"
  item_layout: "file-upload-item/padding-block, file-upload-item/padding-inline, file-upload-item/gap, file-upload-item/text-gap, file-upload-item/status-gap, file-upload-item/actions-gap"
  item_box: "file-upload-item/thumbnail-size, file-upload-item/thumbnail-radius, file-upload-item/thumbnail-background, file-upload-item/thumbnail-background-uploading, file-upload-item/thumbnail-background-success, file-upload-item/thumbnail-background-error"
  item_text: "file-upload-item/icon-foreground, file-upload-item/icon-foreground-uploading, file-upload-item/icon-foreground-success, file-upload-item/icon-foreground-error, file-upload-item/foreground, file-upload-item/muted-foreground, file-upload-item/error-foreground"
  typography: "text/label-md (the file name), text/body-md (the phrase of the zone), text/body-sm (the rule, the format, the size and the status)"
ai_hints:
  - "Use nph-file-upload for a form that attaches several files; for one file use nph-input-file, and for the files of a record outside the form use nph-data-table."
  - "Own the list: set files, and change it when nph-file-upload-add, nph-file-upload-remove and nph-file-upload-retry fire. The zone keeps no state."
  - "Give the zone the rule in one line (formats, size and limit) so the person knows what is accepted before choosing; set accept, max-size and max-files to match it."
  - "On nph-file-upload-add, add the files in files as ready or uploading; for each rejected file say the reason: a size as an item in error, a type or a count as the error of the zone."
  - "Say the reason of an error of the upload in the entry and offer Try again; do not show an error only by color."
  - "Put the zone inside nph-field to get the label, the asterisk and the help text; the reason of the error stays in the zone and shows once: the field draws no error line under it."
  - "Give every text the zone owes, already localized, including the four messages of the live region."
  - "Use the default or large size of the form for the buttons, never compact."
accessibility:
  semantics: "A group named by label, with the Choose files nph-button, the rule and the list of items. The zone is not a button and takes no focus. Each item has no role of its own; its icons are hidden from assistive technology; the status line of an upload in progress is a progressbar named by the file name, with the visible text as its value text. The name of a done file is a link whose click area stretches across the row, and the remove button is a sibling, never a control inside a control."
  accessible_name: "The button uses its visible text. The remove button carries the file name: Remove X, or Cancel upload of X while uploading. The whole name reaches the screen reader through the link and the remove button, even when the name is cut with an ellipsis."
  keyboard:
    - "Tab and Shift+Tab: the Choose files button, then each item in visual order; inside an item, the name link of a done file, Try again on an error and the remove button. The zone takes no focus."
    - "Enter and Space on the button open the system file picker; when the picker closes, the focus goes back to the button."
    - "Enter on the name link of a done file opens the file; Space does nothing, as on a link."
    - "Enter and Space on the remove button remove the file or cancel the upload; on Try again they send the file again."
    - "After a removal the focus goes to the remove button of the next item, then of the previous one, then to the button; after Try again, to the remove button of the same item. The focus moves only if it was lost."
    - "Esc, click outside and the window edge do not apply: the piece opens no floating layer."
  focus: "Only on the Choose files button, the name link of a done file, Try again and the remove button, with the Nephos ring. On a done file the ring draws the whole row, in file-upload-item/focus-border and file-upload-item/focus-halo. Hover does not move the focus."
  contrast: "The text of the zone and of the item meets 4.5:1 in both themes; the text of the disabled zone is exempt. The dashed border of the zone does not identify the control, the button does (WCAG 1.4.11). The colored borders of the item are a reinforcement: the state comes from the text and the icon (WCAG 1.4.1)."
  color_alternative: "Every colored state has text and an icon: the error of the zone turns the rule into the reason with the circle-xmark; the error of an item brings the reason with the circle-xmark; sent and done bring the circle-check and the word; the limit says what to do."
invalid_combinations:
  - "error or limit with disabled — disabled wins, with no state border and no state background."
  - "An uploading entry with no progress, or with a progress outside 0 to 100 — the zone draws nothing."
  - "A size compact — the buttons follow the form, default or large."
  - "A format other than default and compact — the zone draws nothing."
  - "Two entries with the same id — the zone draws nothing."
relations:
  combines_with: [nph-field, nph-button, nph-icon, nph-spinner, nph-image]
  parents: ["a form", "nph-field"]
  children: [nph-button, nph-icon, nph-spinner, nph-image]
  complements_block: [document-upload]
  appears_in: []
anti_patterns:
  - "Showing the error only by the color of the zone."
  - "Making the whole zone a button, or giving it a tab stop."
  - "Making drag and drop the only way to add a file."
  - "Using the compact size on the button or on the remove button."
  - "Giving the remove button no file name."
  - "Announcing each percent of the progress to a screen reader."
  - "Putting a scroll on the list: it grows with the page."
  - "Using the zone for a single file."
sources:
  design_md: "design.md, the file-upload/* and file-upload-item/* tokens, the colors they point to and the global focus/* tokens; the file-lines and file-image icons in `icones_nucleo`"
  decision: "P119 — nph-file-upload: API and semantics"
  tests: "packages/web-components/src/components/nph-file-upload/nph-file-upload.test.ts and packages/web-components/src/components/nph-file-upload-item/nph-file-upload-item.test.ts"
  usage_evidence: "no screen consumes it yet"
  storybook: "packages/web-components/src/components/nph-file-upload/nph-file-upload.stories.ts and nph-file-upload.docs.stories.ts"
  figma: "DS-IA-NEPHOS 5.0, nph-file-upload documentation 5311:8328, sets 5297:7473 and 5298:7669"
---

# nph-file-upload

## Function

**The problem it solves:** receives files in a form, by the button or by drag and drop, and shows
each file in a list with the state of its upload. The person sees, before choosing, the formats,
the size and the number accepted, and after choosing, what happened to each file.

The piece has two tags: `nph-file-upload`, the drop zone and the list, and `nph-file-upload-item`,
the row of one file. The zone draws one item for each entry of `files`; the item also works alone,
as the row of a list of files already saved. The label, the required asterisk and the help text
belong to `nph-field`; the zone takes the place of its control.

**When to use:**

- A form where the person attaches several files to a record and reviews the list before saving.
- The field accepts several files and the person needs to see what is accepted before choosing:
  write the formats, the size and the limit in the rule.
- The files are the center of the section: the default format.
- The zone shares the form with other fields: the compact format, in a container of 668 px or
  more.
- Upload together with the form is the common path: the item in `ready`. Each file is worth on its
  own, with no save button: the automatic upload.
- Show the files already saved as `done` items, with the name as a link that opens the file.

**When NOT to use:**

- **For one file only** — use the single file field (`nph-input-file`).
- **To show the files of a record outside the form**, in table columns — that is a composition
  with `nph-data-table`.
- **To show the error only by the color of the zone** — the rule becomes the reason, with the
  `circle-xmark`.
- **To use the compact size on the button or on the remove button** — use `default` or `large`.
- **For a web address, a confirmation on removal or an extra state for a server error** — they are
  outside the component.
- **To make the whole zone a button** — the trigger is the Choose files button.

## Variants

| Variant | Values | Choose when |
|---|---|---|
| `format` | `default`, `compact` | `default` when the files are the center of the section; `compact` when the zone shares the form with other fields, in a container of 668 px or more |
| Item `kind` | `file`, `image` | `file` for any document, with the `file-lines` icon in a box; `image` for a picture, with the thumbnail |
| `size` | `default`, `large` | The size of the rest of the form, for the button and the remove button; never `compact` |

The Figma properties are `formato` (`padrão`, `compacta`) and `estado` for the zone, and `estado`
(`pronto`, `enviando`, `enviado`, `erro`, `concluído`, `concluído-hover`, `concluído-foco`) and
`tipo` (`arquivo`, `imagem`) for the item. In code, the state of the zone comes from what the page
sets (`error`, `max-files`, `disabled`) and from the pointer, and the state of an item is its
`status`.

**By density:** `not_applicable`.

**Do not combine with:** `compact` in a container narrower than 668 px, where the zone uses the
default format; an uploading entry with no `progress`.

## States

The zone has seven states, by precedence: `disabled`, `dragging`, `error`, `limit`, `empty`.
Hover and focus come from the button.

| State | Token | What changes for the person |
|---|---|---|
| `empty` | `file-upload/background`, `file-upload/border` | A dashed border, the cloud icon in light, the phrase, the button and the rule |
| `hover` | the tokens of `nph-button` | The button changes and the icon turns solid; the border does not change |
| `focus` | the focus tokens of `nph-button` | The ring on the button and the solid icon; the zone takes no focus |
| `dragging` | `file-upload/background-dragging`, `file-upload/border-dragging` | The brand colors, the phrase `Drop to add the files` and the solid icon; the button leaves with its place kept |
| `error` | `file-upload/background-error`, `file-upload/border-error`, `file-upload/error-foreground` | The error colors and the reason in place of the rule, with the `circle-xmark` |
| `limit` | `file-upload/background-limit`, `file-upload/border-limit` | The warning colors, the phrase that says the limit, the rule that says how to free space and a disabled button |
| `disabled` | `file-upload/disabled-opacity` | The whole zone is dimmed, with a real `disabled` on the button |

The item has five statuses, and two interaction states on `done`.

| Status | Token | What changes for the person |
|---|---|---|
| `ready` | `file-upload-item/background`, `file-upload-item/border` | The file is chosen and goes with the form: name, then format and size |
| `uploading` | `file-upload-item/background-uploading`, `file-upload-item/border-uploading` | The spinner and `Uploading · 64%`, with no bar |
| `sent` | `file-upload-item/background-success`, `file-upload-item/border-success` | The `circle-check` and the word |
| `error` | `file-upload-item/background-error`, `file-upload-item/border-error` | The reason with the `circle-xmark`, and Try again |
| `done` | `file-upload-item/background-done`, `file-upload-item/border-done` | The file is saved: the name is a link, with the `circle-check` and the word |
| `done` on hover | `file-upload-item/border-done-hover` | The name is underlined and the border changes |
| `done` on focus | `file-upload-item/focus-border`, `file-upload-item/focus-halo` | The ring draws the whole row |

**Combined states (rule T11):** error or limit with `disabled` — disabled wins, with no state
border and no state background, only `file-upload/disabled-opacity`. The item has no disabled state
in the design; with the zone disabled the code follows the same rule: the items go back to the
ready look, under the disabled opacity, with disabled buttons and the name as text. Selected or
checked does not apply.

**Business rule the piece carries:** the zone is controlled — the page owns the list — and
validates what the person chooses, by type, then size, then the room left by `max-files`.

**Domain error states:** a type that is not accepted, a file above the size and a limit that is
passed, reported by the zone and said by the page; an upload that failed, said by the page in the
entry.

## Accessibility

| Criterion | Rule |
|---|---|
| Semantics | A group named by `label`, with the button, the rule and the list. The zone is not a button. The progress is a `progressbar` on the status line of the item. The name of a done file is a link with a stretched click area, and the remove button is a sibling |
| Accessible name | The button, its visible text. The remove button, `Remove X` or `Cancel upload of X`, with the whole file name even when it is cut |
| Keyboard | Tab: the button, then each item; inside it the name link, Try again and the remove button. Enter and Space open the picker, remove or cancel, or send again. Enter opens a done file |
| Focus | After the picker closes, the button; after a removal, the remove button of the next item, then of the previous one, then the button; after Try again, the remove button of the same item. The ring draws the whole row of a done item |
| Contrast | The text meets 4.5:1 in both themes; the dashed border does not identify the control (the button does); the colored borders of the item are a reinforcement |
| Alternative to color | Every colored state has text and an icon |
| Target size | The button and the remove button use the size of the form, `default` or `large`, never `compact`: 24 by 24 at least (WCAG 2.5.8). Dragging has the button as an alternative (WCAG 2.5.7) |
| Live region | One `aria-live` polite region announces added, sent, failed and removed files by comparing the list; nothing on the first render; no announcement per percent |
| Button description | The rule, the limit rule or the reason of the zone is also the `description` of the Choose files `nph-button`, which draws it hidden in its own shadow root and points its native button at it, because an id of this root cannot cross into the button; the group keeps its own `aria-describedby`. The description of the field is not passed to the button (DSA-74 D-2, DSA-82; P127) |
| Field message | Inside `nph-field` the zone declares `nphFieldShowsError`: while the field is invalid the field draws no error line under the zone, and the reason shows once, in the zone, in place of the rule (DSA-74 D-4, DSA-82; P127). The help and the counter stay on the line of the field |

## Relations

**Combines with:** `nph-field`, `nph-button`, `nph-icon`, `nph-spinner` and `nph-image`.

**What is the parent:** a form, usually inside `nph-field`.

**What is the child:** `nph-button` (Choose files, Try again and the remove button, which is the
icon-only `nph-button`), `nph-icon`, `nph-spinner` and `nph-image` (the thumbnail).

**Which block this piece complements:** `document-upload`, for the zone and its list in the section of a document, next to the name and the type.

**Appears in layouts:** none yet.

## Tokens, intent and AI hints

| Part | Token |
|---|---|
| Zone | `file-upload/background`, `file-upload/border`, `file-upload/border-width`, `file-upload/border-style`, `file-upload/radius`, `file-upload/padding`, `file-upload/gap` |
| Compact format | `file-upload/padding-compact-block`, `file-upload/padding-compact-inline`, `file-upload/gap-compact`, `file-upload/gap-text-compact` |
| States | `file-upload/*-dragging`, `file-upload/*-error`, `file-upload/*-limit`, `file-upload/disabled-opacity` |
| Icon and text | `file-upload/icon-size`, `file-upload/icon-foreground*`, `file-upload/foreground*`, `file-upload/muted-foreground`, `file-upload/error-foreground`, `file-upload/error-gap` |
| List | `file-upload/list-gap` |
| Item | `file-upload-item/*`, `focus/ring-width` |
| Typography | `text/label-md`, `text/body-md`, `text/body-sm` |

**Usage restrictions:** the component does not choose size, color or radius: everything comes from
a token. The dashed border is a stroke style: the zone reads `file-upload/border-style`, which
points to `core/border-style/dashed` (in CSS the keyword `dashed`). The 668 px of the compact format is
written in the CSS in `rem`, because a container query takes no custom property; the zone must
have a width of its own, which a block parent and a flex column give it.

**AI hints:**

- Use `nph-file-upload` for a form that attaches several files; for one file use
  `nph-input-file`.
- Own the list: set `files` and change it when the three events fire. The zone keeps no state.
- Give the zone the rule in one line and set `accept`, `max-size` and `max-files` to match it.
- On `nph-file-upload-add`, add the accepted files to `files` and say the reason of each rejected
  one.
- Say the reason of an upload error in the entry and offer Try again.
- Put the zone inside `nph-field` for the label, the asterisk and the help text.
- Give every text the zone owes, already localized.

## Examples

**Recommended case:** a form with the zone in the default format, the rule `PDF, PNG or JPG · up
to 5 MB · up to 5 files` and, below it, three items: one uploading at 64%, one with an error and
Try again, and one done, whose name opens the file.

**Alternative case:** the compact format in a form with other fields, in a container of 668 px or
more; the limit reached, with the button disabled and the rule saying how to free space; the
single zone in an error, with the reason in place of the rule.

## Anti-patterns

- **Do not show the error only by color** — the rule becomes the reason.
- **Do not make the zone a button or give it a tab stop** — the trigger is the Choose files button.
- **Do not make drag and drop the only way** — the button is the alternative.
- **Do not use the compact size** on the button or on the remove button.
- **Do not leave the remove button without the file name.**
- **Do not announce each percent** to a screen reader.
- **Do not put a scroll on the list** — it grows with the page.
- **Do not use the zone for a single file.**
- **Invalid combinations:** an uploading entry with no progress; a size `compact`; a repeated `id`.
- **Do not create without a decision:** a state for a server error, a confirmation on removal, an
  icon per extension, or a token, new or changed.

## Sources and decisions

- **The repository `design.md`:** the `file-upload/*` and `file-upload-item/*` tokens, the colors
  they point to, the global `focus/*` tokens and the `file-lines` and `file-image` icons.
- **The decision that originated it:** P119 — `nph-file-upload`: API and semantics. The
  documentation was accepted in Figma (frame `5311:8328`, sets `5297:7473` and `5298:7669`); the
  property names, the controlled list, the events, the validation, the live region and the
  thumbnail are a technical proposal of this implementation. Decisions answered on 2026-11-16
  (DSA-74): D-2 (decided by Claude by Indiane's delegation), the description of `nph-button`; D-3
  and D-5, nothing changes; D-4, the reason shows once, in the zone (code in DSA-82, P127). D-1, the
  dashed border token, was closed in DSA-74: the zone reads `file-upload/border-style`.
- **Tests:** `packages/web-components/src/components/nph-file-upload/nph-file-upload.test.ts` and
  `packages/web-components/src/components/nph-file-upload-item/nph-file-upload-item.test.ts`.
- **Usage evidence:** no screen consumes it yet.
- **Storybook:** `packages/web-components/src/components/nph-file-upload/nph-file-upload.stories.ts` (Validation) and
  `nph-file-upload.docs.stories.ts` (Docs).
- **Figma:** `nph-file-upload` documentation frame (`5311:8328`), sets `5297:7473` and `5298:7669`,
  in `DS-IA-NEPHOS 5.0`.
