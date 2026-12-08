---
name: nephos-design-contract
description: Use when building, changing or reviewing any Nephos interface and the question is a design rule: which token to use for a color, text, space, radius, shadow, motion, icon or chart; how dark mode, brands and themes work; contrast, focus and other accessibility minimums; whether a request breaks a hard rule or an anti-pattern (literal color, core token, Duotone on a button, icon-only delete, two primary buttons, shadow in dark mode, removed focus); the page grid, margins and shell; or when something is missing and you are tempted to invent a token, component or value.
---

# Nephos design contract

Answer in the language of the person you are talking to. This text is in English; code, token names and component names stay as written.

This skill carries the rules of `design.md`. It does not choose a component (use the skill `nephos-choose-component`) and it does not teach a framework. Every rule below cites its source: a section of `design.md` (§) or an anti-pattern code (A). A rule here is copied from there and never added to it. When a rule is not enough for the case, open the reference it points to; the reference holds the full text.

## Order of consultation

1. This skill and its references, which copy `design.md`.
2. The reference of the piece you will use, in the skill `nephos-choose-component` (it copies the sheet of the piece).
3. If neither answers: stop and ask, with the `GAP` block below (§8). Never pick the most similar token, never invent a value, never adapt a component.

A token row with no guidance in the token reference is a gap in `design.md`, not a permission: ask.

## The eight hard rules (§1, full text in [hard-rules.md](references/hard-rules.md))

When a request breaks one of them, refuse, name the rule and offer the way that is allowed. Cite it as "hard rule N" or by its `A` code.

1. A component is a Web Component with the strict prefix `nph-`, and its class is `.nph-<name>`.
2. A component is written only in Lit. Never Tailwind or any utility CSS, and never shadcn or Radix as a dependency (A15). A framework package only adapts the elements to its platform.
3. Never a literal color, spacing, font or radius in component CSS: only `var(--nph-*)` (A2, A16, A24, A32, A40, A57).
4. Components consume only semantic tokens, never the core layer (A1, A25, A33).
5. Color is never the only indicator: every state carries an icon and text besides the color (A6, A65, A75).
6. Visible focus is mandatory and is never removed (A7).
7. Text on a surface meets 4.5:1 and a control boundary meets 3:1 (§4).
8. Never create a token, component, icon or pattern to work around a gap; a new tone "just this once" is A12. Go to §8.

## Which token: the question that decides (§2 to §2i, full text in [selection-criteria.md](references/selection-criteria.md))

- **Color (§2).** `color/muted` is permanent and `color/accent` is temporary: if the state ends when the pointer leaves, it is accent. `color/destructive` is what the user is about to do and `status/error` is what the system already reported (A5). `color/border` is a divider and `color/input` is the boundary of a form control. `color/card` is fixed content and `color/popover` floats. `color/primary` follows the active brand and `brand/*` is only for showing the seven brands at once (A4). The five states: info is what you need to know, warning may go wrong, error went wrong, success went right (an event, never a permanent "active" badge, A11), help explains.
- **Typography (§2b).** Every text takes one of the fourteen roles (A16). `body` is a sentence and `label` is a tag. `body-lg` is for reading and `body-md` is for operating. `body-sm` and `caption` never carry essential information (A18). One `heading-lg` per page (A22). Emphasis inside a paragraph is `<strong>`, never a label role (A21).
- **Spacing (§2c).** Ask what the two things are to each other: the same unit is `space/inline-tight` or `space/stack-tight`, independent siblings are `space/inline` or `space/stack`, different subjects are `space/section`. The page margin is not a space token: it is `layout/margin-compact`, `layout/margin-default` or `layout/margin-wide`. On a touch screen the control uses `control/height-large` (A30). No 6, 10, 14 or 18 because it looked better (A26).
- **Radius (§2d).** The curve says what the piece is. Operated: `radius/control`. Contains, in the page: `radius/container`. Floats anchored: `radius/overlay-anchored`. Floats large: `radius/overlay`. Carries content: `radius/surface`. A marker: `radius/subtle` or `radius/full`. Touching an edge: `radius/none`. Nested: inner equals outer minus padding, never equal to the outer (A36). Radius is px, not rem (A38), and does not vary by mode (A39).
- **Elevation (§2e).** `elevation/raised` is permanent content, `elevation/dropdown` opens and closes anchored to a trigger (a tooltip too), `elevation/modal` blocks the page and needs `overlay/scrim` (A44). A piece inside a card has `elevation/none` (A43). Hover and focus never raise the level (A45).
- **Grid and layout (§2f).** Twelve columns at every breakpoint (A49); what changes is the margin. The gutter aligns columns and is not the gap between items (A54). `layout/max-reading` is for text read end to end and `layout/max-app` for what is operated (A51, A52). The shell belongs to the system: sidebar 280 and 64, top bar 56 (A53). There are four breakpoints, and they are build values (A55).
- **Motion (§2g).** First ask whether the animation explains what changed (A63). Pick a role, never a duration and a curve by hand (A58). Leaving is faster than entering (A60). `linear` is only for progress and spinner (A61). Animate opacity and transform, not width or height (A62). Reduced motion is mandatory (A64) and motion is never the only sign of a state (A65).
- **Icons (§2h).** See the icon policy below.
- **Chart color (§2i).** The question the data asks decides the family: "which?" is categorical (`chart/1` to `chart/6`), "how much?" is sequential, "above or below?" is diverging, never red to green (A79). A single series is `chart/1`, never `color/primary` (A82). From seven categories on, group the rest into Others with `chart/muted` (A77).

To find a token by what you are painting or spacing, start at [tokens/index.md](references/tokens/index.md). Core and theme tokens are not consumable ([not-consumable.md](references/tokens/not-consumable.md)).

## Dark mode (§3, full text in [dark-mode-and-accessibility.md](references/dark-mode-and-accessibility.md))

Dark mode is not an inversion (A10). Elevation lightens along the surface ramp, and shadow is never used to simulate elevation (A9). No pure black or pure white. The border lightens much more than symmetry suggests. On a floating layer the known limitation of `color/border` applies: read §3 before choosing the border.

## Accessibility minimums (§4, same file)

Text 4.5:1, large text 3:1 (24 px, or 18.66 px in bold; only `heading-lg` and `heading-xl` qualify, A19), component boundary and meaningful icon 3:1, visible focus on every focusable element, and an alternative to color for every state. White on some brands fails, so use the strong tokens: `brand/educacao-strong`, `brand/sistemas-strong` and `brand/comercial-strong`. The fix is on the background, never by lightening the text.

## Icon policy (§2h, A67 to A76, full text in [icons.md](references/icons.md))

- The family is Font Awesome Pro. Classic is the default for every content, action, state, feedback and direction icon; any other family outside Classic and Duotone is forbidden (A70b), and so is Thin (A70).
- Light is the normal state and Solid marks the current item inside a group (A72).
- Duotone is allowed only in structural navigation: menu, sidebar, navigation group, shortcut and location indicator. Never on a button, field, feedback, validation, alert, table or destructive action (A70c). Never mix Duotone and Classic in the same navigation group (A70d).
- An icon stands alone only as a universal symbol (close, search, menu, back, more options), always with an accessible label. An action with consequences, such as delete, approve, publish or export, never has an icon alone (A67). Without visible text the icon has an `aria-label` (A73); with text next to it, `aria-hidden`.
- The icon takes the color of its context (A71), uses `icon/size-sm`, `icon/size-md` or `icon/size-lg` (A68), and never mixes with another icon source (A69).
- The license key stays in an environment variable. Never commit the Pro package or the key (A76).

## Theme contract (header of design.md, full text in [theme-contract.md](references/theme-contract.md))

Brand and color scheme are two independent attributes on the root element: `data-nph-brand` (`sistemas`, `gerencial`, `educacao`, `comercial`, `financeiro`, `igrejas`, `rh`) and `data-nph-color-scheme` (`light`, `dark`). A component never reads the brand. It consumes semantic tokens and the theme layer changes them.

## Anti-patterns

[anti-patterns.md](references/anti-patterns.md) lists every row of §5, grouped by theme, each with its `A` code: general rules and color (A1 to A15), typography (A16 to A23), spacing (A24 to A31), radius (A32 to A39), elevation (A40 to A48), grid and layout (A49 to A56), motion (A57 to A66), icons (A67 to A76) and chart color (A77 to A86). Cite a refusal by its code. Do not repeat a row from memory: open the file, because a row that is not there is not a rule of Nephos.

## When something is missing (§8, full text in [gap-procedure.md](references/gap-procedure.md))

1. Look in the semantic tokens: the `use` of each token says what it is for.
2. Not found: open the reference of the closest piece in `nephos-choose-component`. Its relations say what combines.
3. Still not found: stop. Do not pick the most similar token, do not create a value, do not adapt a component.
4. Return the question in this format:

```
GAP — <what I needed>
Context: <the screen, the flow, the action>
What exists today: <the closest token or component, and why it does not fit>
Decision needed: <the objective question>
Who decides: <UX / engineering / product>
```

5. Mark the output as incomplete. A screen with a gap filled by assumption is delivered only if it says it was an assumption.

Inherit or ask. Never invent.
