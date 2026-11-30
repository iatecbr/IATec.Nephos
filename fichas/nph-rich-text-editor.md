---
piece: nph-rich-text-editor
level: component
status: active
solves: >-
  A multi-line form field for text with simple formatting (bold, italic, underline, strike-through, lists,
  quote, heading and link), with the formatting toolbar at the top of the box, inside nph-field as nph-textarea is.
use_when:
  - "When the person needs to highlight parts of a comment, a task description, a note or a message with bold, a list, a quote, a heading or a link."
  - "Inside nph-field, with a visible label, when the value is HTML that the application stores and shows again."
do_not_use_when:
  - "For text with no formatting: use nph-textarea."
  - "For short text with no formatting, such as a name: use nph-input."
  - "For a document editor with an image, a table, a slash command or a full page: the editor does not cover them."
  - "To show formatted text that nobody edits, outside a field: render the HTML in the page."
api:
  value:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The current value, clean HTML with only the allowed marks: p, h1 to h3, strong, em, u, s, ul, ol, li,
      blockquote, a[href] and br. The value attribute is the initial value and the value of form.reset(); HTML
      that comes in is cleaned to that list. With no visible text it is the empty string, not an empty paragraph.
      Setting it from code fires nothing and leaves no history.
  placeholder:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The invitation shown while the area is empty, already localized. It is not a name: the label is."
  name:
    type: string
    required: false
    default: "null"
    reflects: true
    constraint: "The name of the entry in the form data. It reflects because the form reads the attribute of the host."
  required:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: "With no visible text the editor reports valueMissing through its internals; nph-field shows the message."
  disabled:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: >-
      The whole box at rich-text-editor/disabled-opacity, the toolbar and the footer actions included, with no focus.
      A disabled fieldset disables it too. It wins over readonly and over invalid.
  readonly:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: >-
      The Figma read only state: the toolbar and the divider leave, the text stays readable and selectable, with no
      hover, and a link opens. The footer is not drawn. It wins over invalid.
  invalid:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: "The Figma error state: the error border and aria-invalid. The sentence belongs to nph-field."
  label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The accessible name in text, never visible, that nph-field writes. An associated label wins over it."
  description:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The accessible description in text, never visible: the help or the error sentence, that nph-field writes."
  counter:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The footer counter text, shown as it comes, such as 0/1000. The editor counts nothing in it and has no limit:
      a limit warns through the nph-field error. textLength gives the length of the visible text by grapheme.
  texts:
    type: "object (property only)"
    required: false
    default: "English defaults"
    reflects: false
    constraint: >-
      The texts the editor draws itself, already localized, merged over the English defaults: toolbar, undo, redo,
      blockStyle, paragraph, heading1, heading2, heading3, bold, italic, underline, strikethrough, bulletedList,
      numberedList, quote, link, clearFormatting, more, groupBlockStyle, groupFormatting, groupListsAndQuote,
      linkTitle, linkAddress, removeLink, apply, linkInvalid and valueMissing.
  actions:
    type: "named slot"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The footer actions, nph-button instances of the consumer, at the end of the footer. The footer shows when there
      is a counter or an action, and never in readonly. disabled turns the actions off with the box.
  input:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: "Fired on every change of the text by the person. It bubbles and crosses the shadow root. Setting value from code never fires it."
  change:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: "Fired when the focus leaves the text after it changed. It bubbles."
variants:
  toolbar:
    axis: density
    choose_when: "Wide when the box has room for every group; narrow, with history, link and More, when it has not. The editor chooses by the width of the box; there is no state in between."
    do_not_combine_with:
      - "a toolbar turned off to edit formatted text."
  state:
    axis: appearance
    choose_when: "default, error, disabled and readonly; hover and focus come from the pointer and the keyboard."
    do_not_combine_with:
      - "readonly with a footer."
states:
  default:
    token: "rich-text-editor/border and rich-text-editor/background"
    changes_for_user: "A box with the toolbar at the top and the text area below."
  hover:
    token: rich-text-editor/border-hover
    changes_for_user: "The border takes the hover tone."
  focus:
    token: "rich-text-editor/focus-border and rich-text-editor/focus-halo"
    changes_for_user: "With the focus in the text area, the box shows the border and a halo outside it. A toolbar button shows its own focus."
  error:
    token: "rich-text-editor/border-error and rich-text-editor/focus-halo-error"
    changes_for_user: "The error border, kept on hover and on focus; the halo is the error one on focus."
  disabled:
    token: "rich-text-editor/background-disabled and rich-text-editor/disabled-opacity"
    changes_for_user: "The whole box fades, takes no focus and has the muted background."
  readonly:
    token: rich-text-editor/border
    changes_for_user: "The toolbar and the divider leave; the text stays readable and selectable."
business_rules:
  - "The value is clean HTML with only the allowed marks. The editor writes it from its own state and cleans HTML that comes in and a paste; color, font, table, image and inline style never enter. The consuming server sanitizes too."
  - "A link accepts only https:, http: and mailto:. An address with no protocol gets https://. javascript:, data: and any other protocol shows an error in the field Link address. The link opens in a new tab with rel noopener noreferrer; a click in editing places the cursor."
  - "Enter makes a new paragraph or list item and never submits the form; Shift+Enter breaks the line in the same block."
  - "The toolbar is wide with room and narrow without. Narrow keeps history, link and More; More is one flat nph-dropdown-menu with three labeled groups, three separators and twelve items, Clear formatting last."
  - "Undo and redo are disabled with no history, and the arrow keys skip them. A value set from code leaves no history."
  - "With the cursor collapsed, Apply inserts the address itself as the link. With the cursor inside a link, the surface shows its address and Remove link."
  - "Ctrl or Cmd + K opens the link surface and does not reach nph-command. Opened by the shortcut in the text, Esc, Remove link and Apply give the focus back to the text at the selection; opened by the button, to the button."
  - "A press on the toolbar does not take the focus off the text, so the selection stays; the keyboard is not touched."
  - "The text area grows to rich-text-editor/content-max-height and then scrolls inside; the toolbar stays in view."
  - "Disabled wins over readonly, and readonly wins over invalid. Checked plus disabled keeps the checked background under the opacity."
domain_errors:
  - "required and empty: valueMissing, shown by nph-field."
  - "An address the link rule refuses: the error of the field Link address."
tokens:
  box: "rich-text-editor/background, rich-text-editor/background-disabled, rich-text-editor/border, rich-text-editor/border-hover, rich-text-editor/border-error, rich-text-editor/border-width, rich-text-editor/radius, rich-text-editor/width"
  focus: "rich-text-editor/focus-border, rich-text-editor/focus-halo, rich-text-editor/focus-halo-error, rich-text-editor/focus-halo-width, rich-text-editor/focus-halo-radius"
  disabled: rich-text-editor/disabled-opacity
  toolbar: "rich-text-editor/toolbar-background, and the toolbar/* tokens of nph-toolbar"
  divider: "rich-text-editor/divider, rich-text-editor/divider-width"
  area: "rich-text-editor/content-padding-x, rich-text-editor/content-padding-y, rich-text-editor/content-min-height, rich-text-editor/content-max-height"
  content: "rich-text-editor/foreground, rich-text-editor/placeholder-foreground, rich-text-editor/link-foreground, rich-text-editor/block-gap, rich-text-editor/list-indent, rich-text-editor/quote-border, rich-text-editor/quote-border-width, rich-text-editor/quote-padding-start"
  footer: "rich-text-editor/counter-foreground, rich-text-editor/footer-gap, rich-text-editor/footer-actions-gap"
ai_hints:
  - "Use nph-rich-text-editor for text with bold, lists, quote, heading or link; for text with no formatting, use nph-textarea; for a short one, nph-input."
  - "Put it inside nph-field with a visible label; the placeholder is not a name."
  - "Read the value as clean HTML and show it back by setting value or by rendering it in the page; sanitize it again on the server."
  - "Pass the button names and the link texts in texts, in the language of the application."
  - "Write the counter text yourself from textLength on input; the editor has no limit."
  - "Do not turn off the toolbar to edit formatted text: for that, use readonly, which also takes the toolbar away."
  - "Put Cancel and Send in the actions slot when the field sends itself, as in a comment."
accessibility:
  semantics: "The text area is a contenteditable with role textbox and aria-multiline, named by the label of nph-field, with the help and the error in aria-describedby, aria-required, aria-invalid and aria-readonly. The toolbar is role toolbar, named, with aria-controls pointing to the text area."
  accessible_name: "The text area by the label of the field. Each icon-only button by its name; the tooltip shows the name and the shortcut, such as Bold · Ctrl+B, and a disabled button has no tooltip."
  keyboard:
    - "The toolbar is one Tab stop and the text area another, in that order. Right and Left move between the toolbar buttons and wrap; Home and End go to the first and the last; a disabled button is skipped."
    - "Tab leaves the text area: the editor does not trap the focus. Alt+F10 goes from the text to the toolbar."
    - "Ctrl or Cmd + B, I and U format; Z undoes; Shift + Z redoes; K opens the link surface."
    - "Enter makes a paragraph or a list item; Shift+Enter breaks the line."
    - "Esc closes only the open layer: the menu, the link surface or the tooltip."
  focus: "With the focus in the text area, the box shows rich-text-editor/focus-border and rich-text-editor/focus-halo. A toolbar button shows its own ring."
  contrast: "The text, the placeholder and the link pass 4.5:1 in both schemes; the box border passes 3:1. The known limit of the error halo in dark and of the focus border of nph-togglebutton hold from the foundation."
  color_alternative: "A checked button changes its background and its icon and announces aria-pressed; the error adds the error border to the message of nph-field; the link is underlined."
invalid_combinations:
  - "readonly with a footer — the footer is not drawn and the editor warns in development."
  - "No accessible name — the editor renders and warns once in development."
  - "A toolbar turned off to edit formatted text — not a state of the piece."
  - "A link address with a protocol other than https:, http: and mailto: — refused with an error in the field."
  - "An image, a table, a slash command or markdown shortcuts — out of the v1."
relations:
  combines_with: [nph-field, nph-toolbar, nph-button, nph-togglebutton, nph-separator, nph-dropdown-menu, nph-popover, nph-input, nph-tooltip, nph-icon]
  parents: [nph-field]
  children: [nph-toolbar, nph-separator, nph-dropdown-menu, nph-popover, nph-button, nph-togglebutton]
  complements_block: []
  appears_in: []
anti_patterns:
  - "Using the editor for short text with no formatting."
  - "Turning off the toolbar to edit formatted text."
  - "Using the placeholder in place of the label."
  - "Trusting the value without sanitizing it on the server."
  - "Setting a style, a color or a font on the content: the value only knows the allowed marks."
sources:
  design_md: "design.md, the rich-text-editor tokens, layout/multiline-min-height, layout/multiline-max-height, space/control-padding and the focus tokens"
  decision: "DSA-105, P143 (API and semantics, Lexical, the square nph-togglebutton) and D-1 of the task, answered on 23/11/2026"
  tests: "packages/web-components/src/components/nph-rich-text-editor/nph-rich-text-editor.test.ts and nph-rich-text-editor.value.test.ts"
  usage_evidence: "none in code yet"
  storybook: "packages/web-components/src/components/nph-rich-text-editor/nph-rich-text-editor.stories.ts"
  figma: "DS-IA-NEPHOS 5.0, nph-rich-text-editor documentation frame 7926:14926, root 7742:1107, field set 7744:282 and toolbar set 7743:137"
---
# nph-rich-text-editor
## Function
**The problem it solves:** a form field for text with simple formatting. It sits inside `nph-field`, as
`nph-textarea` does, with the formatting toolbar at the top of the box: undo and redo, the block style,
bold, italic, underline, strike-through, the two lists, quote, link and clear formatting. The value is
clean HTML. It is not a document editor: image, table, slash command and full page stay out of it.
**When to use:**
- When the person needs to highlight parts of a comment, a task description, a note or a message.
- Inside `nph-field`, with a visible label, when the application stores the HTML and shows it again.
**When NOT to use:**
- **Text with no formatting** — use `nph-textarea`; for a short one, `nph-input`.
- **A document editor** — the editor has no image, table or slash command.
- **Formatted text that nobody edits** — render the HTML in the page.
## Variants
**By appearance:** the state. `default`, `error`, `disabled` and `readonly` are properties; hover and focus
come from the pointer and the keyboard.
**By density:** the toolbar, wide or narrow, chosen by the width of the box and never by the screen.
| Variant | Choose when |
|---|---|
| Wide toolbar | The box has room for every group, which takes about 577 px inside it with the trigger on Paragraph |
| Narrow toolbar | It has not: history and link in view, and the rest in More |
**By size:** `not_applicable`; one size, with the compact toolbar.
**Do not combine with:** a toolbar turned off; `readonly` with a footer.
## States
| State | Token | What changes for the person |
|---|---|---|
| Default | `rich-text-editor/border`, `rich-text-editor/background` | The box with toolbar and area |
| Hover | `rich-text-editor/border-hover` | The border takes the hover tone |
| Focus | `rich-text-editor/focus-border`, `rich-text-editor/focus-halo` | Border and halo outside the box |
| Error | `rich-text-editor/border-error`, `rich-text-editor/focus-halo-error` | The error border, on hover and focus too |
| Disabled | `rich-text-editor/background-disabled`, `rich-text-editor/disabled-opacity` | The box fades and takes no focus |
| Read only | `rich-text-editor/border` | The toolbar leaves; the text stays readable |
**Feedback and focus:** the box shows the focus when the focus is in the text area; each toolbar button
shows its own. Disabled wins over read only, and read only wins over error. Inside the disabled box, the
actions and the buttons keep their own opacity too.
**Business rule the piece carries:**
- The value is clean HTML with only the allowed marks; a paste and any HTML that comes in are cleaned to them.
- A link accepts `https:`, `http:` and `mailto:` only; with no protocol it gets `https://`.
- Enter never submits the form.
- Ctrl or Cmd + K opens the link surface and does not reach `nph-command`.
- A value set from code leaves no history.
**Domain error states:** `required` and empty, shown by `nph-field`; a link address the rule refuses,
shown in the field Link address.
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | The text area is `role` textbox with `aria-multiline`; the toolbar is `role` toolbar with `aria-controls` to the area |
| Accessible name | The area by the label of `nph-field`; each icon-only button by its name, with a tooltip that adds the shortcut |
| Keyboard | The toolbar is one Tab stop, the area another; arrows, Home and End in the toolbar; Tab leaves the area; Alt+F10 goes to the toolbar; Ctrl or Cmd + B, I, U, Z, Shift + Z and K |
| Focus | The box shows the ring when the focus is in the area; a button shows its own |
| Contrast | Text, placeholder and link 4.5:1; the box border 3:1 |
| Alternative to color | `aria-pressed` and the icon on a checked button; the error border with the message; the underlined link |
| Touch target | The icon-only buttons are 28 × 28 px, 8 px apart, above the 24 px of WCAG 2.5.8 |
| Known limit | A selection that is partly bold shows the unchecked look and announces `aria-pressed` false; no system read draws a mixed one |
## Relations
**Combines with:** `nph-field` (around it), `nph-toolbar` (the bar), `nph-button` and `nph-togglebutton`
(the buttons; the toggles use the square `shape`), `nph-separator` (the dividers), `nph-dropdown-menu` (block
style and More), `nph-popover` with `nph-input` (the link surface) and `nph-tooltip`.
**What is the parent:** `nph-field`.
**What is the child:** the toolbar, its buttons and dividers, the menus and the link surface, drawn inside it.
**Which block this piece complements:** none yet.
**Appears in layouts:** none yet.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Box | `rich-text-editor/background`, `rich-text-editor/border`, `rich-text-editor/border-width`, `rich-text-editor/radius`, `rich-text-editor/width` |
| Divider | `rich-text-editor/divider`, `rich-text-editor/divider-width` |
| Area | `rich-text-editor/content-padding-x`, `rich-text-editor/content-padding-y`, `rich-text-editor/content-min-height`, `rich-text-editor/content-max-height` |
| Content | `rich-text-editor/foreground`, `rich-text-editor/link-foreground`, `rich-text-editor/block-gap`, `rich-text-editor/list-indent`, `rich-text-editor/quote-border`, `rich-text-editor/quote-border-width`, `rich-text-editor/quote-padding-start` |
| Footer | `rich-text-editor/counter-foreground`, `rich-text-editor/footer-gap`, `rich-text-editor/footer-actions-gap` |
**Usage restrictions:** the editor binds its `rich-text-editor/*` tokens and never the semantic each one points
to. Pieces by instance keep their own tokens. The text styles come from `text/*`.
**AI hints:**
- Use `nph-rich-text-editor` for text with bold, lists, quote, heading or link; for text with no formatting use
  `nph-textarea`.
- Put it inside `nph-field` with a visible label.
- Read the value as clean HTML and sanitize it again on the server.
- Pass the button names and the link texts in `texts`.
- Write the counter text from `textLength` on `input`; the editor has no limit.
- Use `readonly` to show the text with no toolbar; never turn the toolbar off.
## Examples
**Recommended case:** the task description in `nph-field`, with a placeholder, the help text and `required`.
**Alternative case:** meeting notes in a wide box, with heading, paragraph, list, quote and link, and the footer
with the counter and the actions Cancel and Send; or the same description with an error.
## Anti-patterns
- **Do not use the editor for short text with no formatting** — use `nph-input`, or `nph-textarea` for long text.
- **Do not turn off the toolbar to edit formatted text.**
- **Do not use the placeholder in place of the label.**
- **Do not trust the value without sanitizing it on the server.**
- **Invalid combinations:** `readonly` with a footer; a link address with another protocol.
- **Do not create without a decision:** an image, a table, a slash command, markdown shortcuts, a sticky or
  wrapping toolbar, more densities or sizes, a button for alignment, font, color or code.
## Sources and decisions
- **The repository `design.md`:** the `rich-text-editor/*` tokens, `layout/multiline-min-height`,
  `layout/multiline-max-height` and the focus tokens.
- **The decision that originated it:** the accepted documentation of `nph-rich-text-editor` (DSA-105), P143 and
  D-1, answered on 23/11/2026.
- **Tests:** `packages/web-components/src/components/nph-rich-text-editor/nph-rich-text-editor.test.ts` and
  `nph-rich-text-editor.value.test.ts`.
- **Usage evidence:** none in code yet.
- **Storybook:** `packages/web-components/src/components/nph-rich-text-editor/nph-rich-text-editor.stories.ts` (Validation).
- **Figma:** the documentation frame (`7926:14926`), root `7742:1107`, field set `7744:282` and toolbar set
  `7743:137` in `DS-IA-NEPHOS 5.0`.
