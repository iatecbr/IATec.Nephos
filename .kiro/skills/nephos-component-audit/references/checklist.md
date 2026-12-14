# Judgment checklist for the audit of a piece

Every line is a question with a source. Answer it from the code, the sheet and the tests of the piece. A rule number is a rule of `design.md` section 1, and an `A` code is a row of its section 5 (the generated copy is in `skills/nephos-design-contract/references/`).

## Contents

- Accessibility
- Keyboard and focus
- API and neighbors
- States and tests
- Skills that cite the piece

## Accessibility

- [ ] The element or the role is the one the sheet names in `accessibility.semantics`, and the shadow DOM keeps it.
- [ ] The accessible name has a source: a label, a slot, an attribute. Where the name is empty, the component says so in development, as the other pieces do with `console.error`.
- [ ] Color is never the only indicator of a state: each state also has an icon and text (rule 5, A6).
- [ ] The text meets 4.5:1 and a control boundary 3:1 (rule 7, WCAG 2.2 AA). Check it on the tokens the sheet lists, in both color schemes, with the `wcag-audit-patterns` skill when it is available.
- [ ] The visible focus is drawn on every focusable element and is never removed (rule 6, A7).
- [ ] A motion has a branch for `prefers-reduced-motion`.
- [ ] A direction is not written as left and right where the writing direction changes it: `packages/behaviors` takes `rtl` for the position of a layer, and `start` and `end` follow the writing direction of the anchor.
- [ ] A disabled, loading or invalid state is announced, not only drawn.

## Keyboard and focus

- [ ] `docs/behaviors.md` lists the behavior the piece needs (roving focus, typeahead, selection, position). The piece uses it, or the report says why it does not.
- [ ] The key map matches the WAI-ARIA pattern the catalog names for it. Search the pattern with `npx -y modern-web-guidance@latest search "<pattern>"` and compare.
- [ ] A new interaction that more than one piece needs is a pure function in `packages/behaviors/src/core`, with its test, before any binding (`AGENTS.md`, "Behaviors"). It is not written inside the component.
- [ ] Focus goes back where the person was when a layer closes, and does not get lost when the focused item is removed.

## API and neighbors

- [ ] Each property, event, slot and part in the source is in the `api` of the sheet, with the type and the default the code has (the script lists the drift).
- [ ] An event of the piece is `nph-` plus a name, bubbles the way its neighbors do, and carries a typed `detail`.
- [ ] The piece and its nearest neighbor (the sheet names it under `do_not_use_when`) take the same shape for the same thing: the same item object, the same event name, the same attribute.
- [ ] `invalid_combinations` of the sheet are the ones the code rejects or reports, and none of them draws something wrong silently.
- [ ] A form control has its line in `packages/angular/scripts/form-controls.json` and `packages/vue/scripts/v-model.json`.
- [ ] A change of API is not made here: it is a recorded decision and a pull request.

## States and tests

- [ ] Each state of the sheet (`states`) has a test, and each variant of `variants` a story or a test that shows it.
- [ ] A test asserts behavior, not a snapshot of the markup.
- [ ] The test names an invalid input and the message the component emits for it.
- [ ] The visible text of the story comes from the dictionary of `.storybook/i18n/`, not from the story.

## Skills that cite the piece

- [ ] `node scripts/skill-impact.mjs --base origin/v/5.0.0` lists the hand-written lines of the skills that name the piece: say which of them the change makes wrong.
