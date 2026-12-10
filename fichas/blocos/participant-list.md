---
piece: participant-list
level: block
status: active
solves: >-
  Lets the person build the list of who takes part in a document or a folder: in the send of a
  document it says who signs and in which order, in the share of a folder it says who has access and
  with which permission. It has the add field, the order switch, the handle, the row menu, the active
  person and the loading, empty, error and reorder cases. The block lays the list out and keeps the
  order, the field values and the removal on its own copy of the list; the screen owns the people and
  the rules of the document type.
use_when:
  - "In the send of a document, to say who signs and in which order, or who receives at the same time."
  - "In the share of a folder, to say who has access and with which permission."
  - "When the person adds by search, chooses the role of each one, changes the order when it matters and takes out who should not be there."
do_not_use_when:
  - "For long lists with search, filter and bulk selection: use the data table (nph-data-table)."
  - "To choose one person only: use nph-combobox."
  - "To build the step of the send, the share screen, the Draggable item palette or the Document viewer: they belong to the screen or to other blocks."
api:
  type:
    type: enum
    values: [send, access]
    required: false
    default: send
    reflects: true
    constraint: >-
      The Figma property `tipo`. send is the send of a document: three row fields (`Papel`,
      `Nível de autenticação` and `Envio`), the marker of the person and, with `ordered`, the handle and
      the number. access is the share of a folder: one row field (`Acesso`), no switch, no order and no
      marker. Any other value emits console.error in development.
  ordered:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      `Seguir ordem` is on: each person receives after the previous one, and the handle and the number
      show. Off: the order is kept and everybody receives at the same time. Send only; with access it is
      ignored. The switch sets it and fires nph-participant-list-order. The Figma default is the send
      with order, so the screen sets it.
  participants:
    type: array
    required: true
    default: "empty list"
    reflects: false
    constraint: >-
      Property only. The people in order, each { id, name, support, avatar, fixed, accessText, external,
      badges, role, authentication, delivery, access, error }. support is the e-mail or the origin of the
      access. fixed is the owner or an inherited row: the written access in accessText with a lock, no
      field and no menu. external is an e-mail with no account: the `Externo` badge and the invitation
      line. badges are other badges in secondary light (`Mínimo do tipo`, `Exigido a mais`). role,
      authentication, delivery and access are the values of the row fields. error is the sentence of the
      row error. The block keeps its own copy after a move, a change or a remove, and tells the screen with
      an event; the screen may replace the list at any time.
  active-id:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The id of the person who is placing fields on the sheet, one at a time: the row has color/muted
      and the badge `Posicionando campos`. Property: activeId. The way the person chooses the active
      person is not drawn; the screen sets it.
  options:
    type: object
    required: false
    default: "empty object"
    reflects: false
    constraint: >-
      Property only. The choices of the row fields: roles, authentications, deliveries and accesses, each a
      list of { value, label }.
  suggestions:
    type: array
    required: false
    default: "empty list"
    reflects: false
    constraint: >-
      Property only. The entries of the add field, as nph-combobox takes them (people and groups in one
      list). The block sets filter none: the screen answers nph-participant-list-search with this list.
  texts:
    type: object
    required: true
    default: "empty texts"
    reflects: false
    constraint: >-
      Property only. Every text the block draws, already localized, with {name}, {n}, {position}, {total}
      and {field} replaced where they appear (title, handleLabel, moreLabel, fieldName, removePersonLabel,
      accessMenuLabel, movedStatus, countStatus, removedToast). The block writes no word of its own. A
      missing title, addLabel, listLabel, handleLabel, moreLabel, moveUp, moveDown, moveTop or removeLabel
      emits console.error in development, once.
  minimum:
    type: number
    required: false
    default: 0
    reflects: false
    constraint: >-
      The minimum of people of the document type. At it `Remover` is disabled in the menu with
      texts.minimumReason in the item; the move items stay on. 0 is no minimum.
  maximum:
    type: number
    required: false
    default: 0
    reflects: false
    constraint: >-
      The maximum of people. At it the add field is disabled and texts.maximumReason shows right below,
      in text. 0 is no maximum.
  loading:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The list is loading: skeleton rows at the final height, the column labels stay, the add field and
      the switch are off (LP-PD17) and the screen reader reads texts.loadingLabel.
  error:
    type: enum
    values: ["", load, save]
    required: false
    default: "empty"
    reflects: true
    constraint: >-
      The list error: an nph-notification of severity error above the list, with texts.errorText and the
      action texts.retryLabel, which fires nph-participant-list-retry. save keeps the list and its empty
      state; load draws only the notice, with no nph-empty, because the block does not know whether the
      list is empty. The notice comes before the list in the Tab order.
  readonly:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      A document already sent or no permission: no handle, no row menu and no add field; the values are
      text; the order, the number and the badges stay; the switch is disabled; the row error is not shown.
  reordering:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The `Reordenar` mode of the phone, send with order only. The button sets it; it ends with the order
      off, a read-only list or a screen that is not the phone. In the mode the fields and the active badge
      fold, and each person is a short row with the handle, the number and the row menu.
  heading-level:
    type: number
    required: false
    default: 2
    reflects: false
    constraint: "The level of the title, 2 to 6. Property: headingLevel."
  screen:
    type: enum
    values: [wide, medium, phone]
    required: false
    default: wide
    reflects: true
    constraint: >-
      Read only. The block measures its own width with a ResizeObserver and sets it (LP-PD3): wide from
      1024 px, medium from 768 to 1023, phone below 768 (the breakpoints of design.md). It never reads
      the window.
  slot-none:
    type: "no slot"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The block has no slot: the screen passes data and texts. Everything sits in the shadow root.
  nph-participant-list-add:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fires when the person chooses an entry of the add field or the create row, with detail { value,
      external }. value is the value of the suggestion, or the e-mail typed (external true: an invitation).
      The screen adds the person to participants.
  nph-participant-list-search:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: Fires when the text of the add field changes, with detail { query }. The screen answers with suggestions.
  nph-participant-list-change:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fires when the person changes a row field, with detail { id, field, value }, field being role,
      authentication, delivery or access. The block already holds the new value and clears the row error
      when a role is chosen.
  nph-participant-list-reorder:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fires after a move by the row menu or by a drag, with detail { id, from, to, order }, order being
      the ids in the new order.
  nph-participant-list-remove:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fires when the person is taken out, with detail { id, index }. The toast with `Desfazer` is put in
      the nph-toast-region of the page.
  nph-participant-list-restore:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: "Fires when the person undoes the remove, with detail { id, index }; the block already put the person back in the same place."
  nph-participant-list-order:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: Fires when the person turns `Seguir ordem` on or off, with detail { ordered }.
  nph-participant-list-retry:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: Fires from the action of the list error; no detail.
  undoRemove:
    type: method
    required: false
    default: "none"
    reflects: false
    constraint: Puts the last person removed back in the same place with the same values. The toast calls it.
  focusAddField:
    type: method
    required: false
    default: "none"
    reflects: false
    constraint: Moves the focus to the add field.
variants:
  type:
    axis: behavior
    choose_when: "send for who signs and in which order; access for who has access to a folder and with which permission."
    do_not_combine_with:
      - "ordered with access: the order exists only on send."
  screen:
    axis: appearance
    choose_when: "Chosen by the width of the block, not by the variant: wide rows with columns, medium and phone cards on send, medium rows and phone container on access."
    do_not_combine_with: []
  content:
    axis: structure
    choose_when: "default; loading, empty, list error, row error, read only, the Reorder mode, the minimum and the maximum are told by the data and the properties the screen passes."
    do_not_combine_with:
      - "reordering with a screen that is not the phone, or with the order off: the mode ends."
states:
  default:
    token: "color/background (medium and phone only), space/stack-tight between rows"
    changes_for_user: "The title with the count, the add field, the column labels and one row per person."
  active-person:
    token: "color/muted, badge/primary-light-background"
    changes_for_user: "The row of the active person has a background and the badge `Posicionando campos`."
  loading:
    token: "skeleton/background"
    changes_for_user: "Skeleton rows in place of avatar, name and fields; the labels stay."
  empty:
    token: "empty/title-foreground, empty/description-foreground"
    changes_for_user: "Title with 0, the add field and the empty state."
  list-error:
    token: "notification/error-surface, notification/error-border"
    changes_for_user: "The notice with `Tentar de novo` above the list."
  row-error:
    token: "status/error-text"
    changes_for_user: "The role field in error and the sentence below the e-mail."
  reordering:
    token: "control/height-large"
    changes_for_user: "Phone: the fields fold and each person is a short row with handle, number and row menu."
  dragging:
    token: "state/disabled-opacity (provisional), focus/border, elevation/dropdown"
    changes_for_user: "The source row dims, a line marks where it will land and a preview follows the pointer."
business_rules:
  - "Handle and number show only with the order on (send); with the order off the order is kept and nobody sees a handle."
  - "Every change of order has a path with no drag: `Mover para cima`, `Mover para baixo` and `Mover para o topo` in the row menu (WCAG 2.5.7). At the ends the item that changes nothing is hidden, not disabled (LP-PD9)."
  - "After a move the focus goes back to the row menu of the moved person, scrolled into view; after a drag, to its handle (LP-PD8)."
  - "Remove takes the person out at once and shows the toast with `Desfazer` in the nph-toast-region of the page; with no region the block warns in development and removes with no toast. A second remove replaces the toast of the first."
  - "The focus after remove goes to the next row; with none, to the row menu of the previous person (the access button on the phone access); when that row is fixed, to the add field; with the list empty, to the empty state (LP-PD7)."
  - "Owner and inherited rows are fixed: written access with a lock, no field and no menu."
  - "Change a field: saved at once. The list has no save button."
  - "Minimum: `Remover` disabled in the menu with the reason in the item. Maximum: the add field disabled with the reason below it."
  - "From 8 people the list scrolls inside a maximum height; the title, the switch and the add field stay fixed."
  - "The status region (LP-PD6) is the block's own: role status, polite, atomic, empty from the mount; the same sentence is cleared and written again about 100 ms later."
  - "The block never opens the Reorder mode with the order off or off the phone."
domain_errors: []
tokens:
  handle_icon: list-participants/handle-foreground
  marker: list-participants/marker-foreground
  between_rows: space/stack-tight
  between_cards: space/stack-snug
  card_padding: space/container-padding
  inside_card: space/stack
  between_parts: space/inline
  fixed_access_indent: space/control-padding
  surface: [color/background, color/card, color/border-subtle, color/muted, radius/container, border/width]
  text: [text/heading-sm, text/label-md-strong, text/caption, text/body-md, color/muted-foreground, status/error-text, color/foreground]
  targets: [control/height-default, control/height-large]
  preview: elevation/dropdown
  literal_until_decided: "12, 2 and 6 px of the drawing (LP-PD10) and the 260 px of Many items (LP-PD16), each with a comment in the CSS that points to the item"
ai_hints:
  - "Use nph-participant-list for who signs a document and in which order, and for who has access to a folder."
  - "Pass participants, options, suggestions, texts and the limits; listen to nph-participant-list-add, -search, -change, -reorder, -remove and -order."
  - "Put one nph-toast-region in the page, or the remove has no `Desfazer`."
  - "Do not use it for a long list with search and bulk selection: that is nph-data-table."
  - "Words people use for it: signers, who signs, signing order, participants, share, permissions and people with access."
accessibility:
  semantics: "The people are a list (ul) named by texts.listLabel; the title is a heading of the level of heading-level; the status region has role status, polite and atomic; the list error is an alert (nph-notification); the loading says texts.loadingLabel."
  accessible_name: "Handle: `Reordenar Bruno Lima, posição 2 de 3` (texts.handleLabel). Row menu: `Mais ações de Bruno Lima` (texts.moreLabel). Row fields in a column: texts.fieldName, such as `Papel de Bruno Lima`; in the card the label of each field names it. Phone access button: its visible text, described by `Acesso de Elisa Prado` (LP-PD19)."
  keyboard:
    - "Tab order: `Seguir ordem`, the add field, `Reordenar` or `Concluir` (phone) and, in each row, the handle (LP-PD2), the fields and the row menu; on the phone access, the access button. In the list error the action comes before the list."
    - "Row menu: Enter, Space or Down Arrow opens it; the arrows move; Enter chooses; Esc closes and gives the focus back to the button (nph-dropdown-menu)."
    - "Esc during a pointer drag cancels it and the row goes back to its place."
  focus: "On load the block takes no focus. After a move, after a remove and after `Desfazer` the block moves the focus as the business rules say. In the Reorder mode the focus stays on the same button."
  contrast: "From the pieces. The handle measures 3.0:1 on the list background in light, 2.82:1 on the active row (LP-PD1, pending). The marker 4.18:1 and 3.93:1 in light, 5.70:1 and 3.61:1 in dark."
  color_alternative: "Every person has the name written; the active person has the badge; `Externo`, `Mínimo do tipo` and `Exigido a mais` are badges with text; the lock comes with the written access."
invalid_combinations:
  - "The handle with the order off."
  - "The active person marked only by the background."
  - "A row with no row menu to save room."
  - "A disabled field to say the owner or the inherited access cannot change: use the fixed row."
relations:
  combines_with: [nph-combobox, nph-switch, nph-button, nph-dropdown-menu, nph-avatar, nph-badge, nph-select, nph-field, nph-option, nph-icon, nph-skeleton, nph-empty, nph-notification, nph-toast-region]
  parents: []
  children: [nph-combobox, nph-switch, nph-button, nph-dropdown-menu, nph-avatar, nph-badge, nph-select, nph-field, nph-icon, nph-skeleton, nph-empty, nph-notification]
  complements_block: []
  appears_in: []
  requires:
    - "nph-combobox for adding"
    - "nph-switch for the order"
    - "nph-button as the icon button of the handle and the row menu, and for `Reordenar`, `Concluir` and the access on the phone"
    - "nph-dropdown-menu for the row menu and the access menu on the phone"
    - "nph-avatar"
    - "nph-badge for the badges"
    - "nph-select for the row fields"
    - "nph-icon with the lock for the fixed access"
    - "nph-skeleton, nph-empty and nph-notification for the states, the notification also as a toast in the nph-toast-region of the page"
  acceptable_variations:
    - "send with order, send without order or access"
    - "the screen: wide, medium or phone"
    - "with or without the active person"
    - "with or without owner, inherited and outside people (access)"
    - "the Reorder mode only on the phone, send with order"
  layout_context: "In the signer step of the send of a document and in the share of a folder. The screen around it sets the title of the step and the next actions; the list has no save button, as each change saves at once."
  composition_goal: "Let the person build the list of who takes part: add by search, choose the role of each one, change the order when it matters and take out who should not be there."
anti_patterns:
  - "Showing the handle with `Seguir ordem` off."
  - "Marking the active person only by the background."
  - "Leaving a row with no row menu."
  - "Disabling a field to say the access is fixed."
  - "Overriding a piece inside the block, except the icon color of the handle."
sources:
  design_md: "design.md, tokens_space, tokens_breakpoint (md and lg), control/height-default, control/height-large, text/heading-sm, text/label-md-strong, text/caption, text/body-md, status/error-text, elevation/dropdown and the focus tokens"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-12-08, task DSA-199; pending decisions LP-PD1 to LP-PD19"
  tests: "packages/web-components/src/blocs/nph-participant-list/nph-participant-list.test.ts"
  usage_evidence: "Signature prototype: the signer step of the send and the share of a folder (reference of use and function only)"
  storybook: "packages/web-components/src/blocs/nph-participant-list/nph-participant-list.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 7:13, Root 2817:916, documentation 3119:10118, Annex 3126:17754 and COMPONENT_SET 2817:1417"
---
# participant-list
The element is `nph-participant-list`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other.
## Function
**The problem it solves:** before a document goes out, the person says who signs it and in which order;
when a folder is shared, the person says who has access and with which permission. The block is that
list: an add field that finds people and groups, one row per person with the role fields, a handle and a
row menu to change the order, and the active person who is placing fields on the sheet.
**When to use:**
- In the send of a document, to say who signs, and in the share of a folder, to say who has access.
- Send with order: when each person receives only after the previous one. Send without order: when
  everybody receives at the same time. Access: when the list says who sees or manages a folder.
**When NOT to use:**
- For long lists with search, filter and bulk selection: `nph-data-table`.
- To choose one person only: `nph-combobox`.
## Variants
**By type:** `send` and `access`; the send has the order on or off (`ordered`).
**By appearance:** the screen, chosen by the width of the block: wide (from 1024 px) with columns and the
labels above; medium (768 to 1023 px) with the send as a card with the fields side by side and the access in
rows; phone (below 768 px) with the send as a card with the fields one below the other and the access in one
container with dividers, one line per person.
**By content:** default, loading, empty, list error, row error, read only, the Reorder mode, the minimum and
the maximum, told by the data and the properties the screen passes.
**By size:** `not_applicable`; the controls are default on the wide screen and large on medium and phone.
**By density:** `not_applicable`.
**Do not combine with:** `ordered` with `access`; `reordering` off the phone or with the order off.
## States
| State | Token | What changes for the person |
|---|---|---|
| Default | `space/stack-tight` | Title with the count, add field, column labels and one row per person |
| Active person | `color/muted`, `badge/primary-light-background` | Background and the badge `Posicionando campos` |
| Loading | `skeleton/background` | Skeleton rows at the final height; the labels stay; the add field and the switch are off |
| Empty | `empty/*` | Title with 0, the add field and the empty state |
| List error | `notification/error-*` | The notice with `Tentar de novo` above the list |
| Row error | `status/error-text` | The role field in error and the sentence below the e-mail |
| Reorder mode | `control/height-large` | Phone: fields folded, short rows with handle, number and row menu |
| Dragging | `focus/border`, `elevation/dropdown` | The source row dims, a line shows the drop and a preview follows the pointer |
**Feedback and focus:** hover, focus, disabled and error belong to the pieces. The block moves the focus
only after a move, a remove, an undo and in the Reorder mode (see the business rules).
**Business rule the piece carries:**
- Handle and number only with the order on.
- Every drag has the same result by the row menu; the items that change nothing at the ends are hidden.
- Remove takes the person out at once with a toast and `Desfazer`.
- The owner and the inherited row are fixed, in text with a lock.
- The minimum disables `Remover`; the maximum disables the add field; each says its reason.
- From 8 people the list scrolls with the top fixed.
**Domain error states:** the list error on a load or a save, and the error of a row.
**Provisional decisions:** LP-PD1 to LP-PD19 in the task DSA-199 stay open. The code follows the
recommended or the drawn behavior: the handle in the Tab order with its name (LP-PD2), the screen by the
width of the block (LP-PD3), the focus on the list action button in the mode (LP-PD4), the source row
dimmed with `state/disabled-opacity` because `state/drag-source-opacity` is not in `tokens.css` yet and the
drop line in the focus color (LP-PD5), the block's own status region (LP-PD6), the focus after remove
(LP-PD7) and after a move (LP-PD8), the hidden items at the ends (LP-PD9), the literal 12, 2 and 6 px
(LP-PD10) and 260 px (LP-PD16), the switch as it is (LP-PD11), the e-mail cut with an ellipsis (LP-PD12 to
LP-PD14), the neutral marker (LP-PD15), the whole text in the DOM (LP-PD18), and the access button of the
phone described by the person (LP-PD19: `nph-button` takes only plain slot text, so the visible text is the
accessible name and `Acesso de Elisa Prado` is its description). The interface (LP-PD17) is the one in
`api` above. The field columns are proportional (one share each, up to `layout/input-width`) because the
fixed widths of Annex H are not in the task text.
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | A list named by `texts.listLabel`; the title is a heading; the status region is `status`, polite and atomic; the list error is an alert |
| Accessible name | Handle `Reordenar <name>, posição <n> de <total>`; row menu `Mais ações de <name>`; fields `<field> de <name>` in a column |
| Keyboard and focus | The handle, the fields and the row menu in each row; the row menu moves with no drag; Esc closes the menu or cancels a drag |
| Contrast | From the pieces; the handle in light is below 3:1 (LP-PD1, pending) |
| Alternative to color | Names written; the active person has a badge; badges with text; the lock with the written access |
| Touch target | 36 px on the wide screen; 44 px on medium and phone; the switch keeps its size (LP-PD11) |
| Announcement | A move says the new position; a remove says the count; the toast announces itself; loading says `Carregando participantes` |
## Relations
**Combines with:** `nph-combobox`, `nph-switch`, `nph-button`, `nph-dropdown-menu`, `nph-avatar`,
`nph-badge`, `nph-select`, `nph-field`, `nph-option`, `nph-icon`, `nph-skeleton`, `nph-empty`,
`nph-notification`, `nph-toast-region`.
**What is the parent:** none; it sits in the signer step of the send and in the share of a folder.
**What is the child:** the pieces above.
**Which block this piece complements:** none.
**Appears in the layouts:** the signer step of the send of a document and the share of a folder.
**Requires:** `nph-combobox`, `nph-switch`, `nph-button` (the handle, the row menu, `Reordenar`,
`Concluir` and the access on the phone), `nph-dropdown-menu`, `nph-avatar`, `nph-badge`, `nph-select`,
`nph-icon`, `nph-skeleton`, `nph-empty` and `nph-notification`, also as a toast in the `nph-toast-region`
of the page.
**Acceptable variations:** send with order, send without order or access; wide, medium or phone; with or
without the active person; with or without owner, inherited and outside people; the Reorder mode only on
the phone, send with order.
**Layout context:** in the signer step of the send of a document and in the share of a folder.
**Composition goal:** let the person build the list of who takes part.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Icon of the handle | `list-participants/handle-foreground` |
| Dot of the person | `list-participants/marker-foreground` |
| Between rows | `space/stack-tight`; between cards `space/stack-snug` |
| Card and medium or phone padding | `space/container-padding`; inside the card `space/stack` |
| Between the parts of the row | `space/inline`; the fixed access `space/control-padding` |
| Surface | `color/background`, `color/card`, `color/border-subtle`, `color/muted`, `radius/container`, `border/width` |
| Text | `text/heading-sm`, `text/label-md-strong`, `text/caption`, `text/body-md`, `color/muted-foreground`, `status/error-text` |
| Targets | `control/height-default`, `control/height-large` |
| Drag preview | `elevation/dropdown`; the drop line `focus/border` |
**Usage restrictions:** the block creates no token; the two above were created first in Figma and live in
`semantic.tokens.json`. The only color it paints on a piece is the icon of the handle. The 12, 2 and 6 px
and the 260 px are literal until LP-PD10 and LP-PD16 are decided.
**AI hints:**
- Pass the data, the options, the suggestions and the texts; answer the events.
- Keep one `nph-toast-region` in the page.
- Do not use it for long lists with search and bulk selection.
## Examples
**Recommended case:** send with order on the wide screen; three people sign in order; Bruno Lima is placing
fields; Ana Souza has `Mínimo do tipo`.
**Alternative case:** the share of a folder, with the owner and the inherited group fixed with a lock, Elisa
Prado managing and the outside e-mail with `Externo`; or the phone, with the share in one line per person and
the `Reordenar` mode of the send.
## Anti-patterns
- **Do not show the handle with `Seguir ordem` off** — it promises an order that does not hold.
- **Do not mark the active person only by the background** — add the badge.
- **Do not leave a row with no row menu** — only the drag would change the order and `Remover` would go away.
- **Do not disable a field to say the access is fixed** — use the fixed row with the lock.
- **Do not override a piece inside the block** — except the icon color of the handle.
## Sources and decisions
- **The repository `design.md`:** the tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on
  2026-12-08 (task DSA-199); LP-PD1 to LP-PD19 pending.
- **Tests:** `packages/web-components/src/blocs/nph-participant-list/nph-participant-list.test.ts`.
- **Usage evidence:** Signature prototype, signer step and share of a folder.
- **Storybook:** `packages/web-components/src/blocs/nph-participant-list/nph-participant-list.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:13`, documentation `3119:10118`, Annex
  `3126:17754`, set `2817:1417`.
