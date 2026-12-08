# Nephos 5.0

**English** · [Português (BR)](README.pt-BR.md) · [Español](README.es.md)

Nephos is IATec's Design System. It connects foundations defined in Figma, Web
Components written in Lit, browsable documentation, and visual and behavioral
validation.

> **Under construction.** Whatever is already available for use — components,
> variants, states and rules — lives in Storybook, generated from the code
> itself. Run `npm run storybook` to browse it. This README does not track
> progress counts: phase progress is internal record keeping, not usage
> documentation.

## What Nephos delivers

- Web Components prefixed with `nph-`, written in Lit.
- Tokens and usage rules defined in the `design.md` contract.
- Documentation for components, blocks, layouts and templates.
- Stories and validation in Storybook.
- A consumption guide for Angular, Vue, React and Blazor, in [`docs/consuming.md`](docs/consuming.md).

Nephos does not depend on PrimeNG, shadcn/ui, Radix, Tailwind or any other
component framework. The Obra UI kit is a visual and structural reference, not a
code dependency.

## Running Storybook

Requires Node.js and npm. Validated with Node 24.18.0 and npm 11.16.0.

```bash
npm install
```

```bash
npm run storybook
```

Storybook starts at `http://localhost:6006`.

To build the static version into `storybook-static/`:

```bash
npm run build-storybook
```

A separate Azure Pipeline, `azure-pipelines.storybook.yml`, also builds this
folder and publishes it as the private Build artifact `files`, for a release to
consume; see [`docs/release.md`](docs/release.md).

## Tokens

The values audited in Figma live in `packages/web-components/src/tokens/source/*.tokens.json`. The CSS is
**generated** from them and **must never be edited by hand**.

```bash
npm run build:tokens
```

```bash
npm run test:tokens
```

Format, modes, validations and scope are detailed in
[`docs/tokens.md`](docs/tokens.md).

### Consuming the themes

Brand and color scheme are **independent dimensions**. Put both attributes on
the root element and import the generated CSS:

```html
<html data-nph-brand="educacao" data-nph-color-scheme="dark">
```

| Attribute | Values | Default |
|---|---|---|
| `data-nph-brand` | `sistemas`, `gerencial`, `educacao`, `comercial`, `financeiro`, `igrejas`, `rh` | `sistemas` |
| `data-nph-color-scheme` | `light`, `dark` | `light` |

Omitting both gives you Sistemas in light mode.

## Using the package

Nephos is published as `@iatec/nephos`. Release candidates (`5.0.0-rc.N`) go to a
private Azure DevOps Artifacts feed under the npm tag `rc`; the pipeline never publishes them to `latest`; **every
consumer needs a Font Awesome Pro npm token**, because `lit` and Font Awesome Pro
are peer dependencies. Install, tokens, and the Angular, Vue, React and Blazor setups
are in [`docs/consuming.md`](docs/consuming.md). An Angular, React or Vue application also installs `@iatec/nephos-angular`, `@iatec/nephos-react` or `@iatec/nephos-vue`, which
are published in lockstep with `@iatec/nephos` (same version, same feed, same tag): see [Angular](docs/consuming.md#angular), [React](docs/consuming.md#react) and [Vue](docs/consuming.md#vue-3).

```bash
npm install @iatec/nephos@rc lit @fortawesome/pro-light-svg-icons @fortawesome/pro-solid-svg-icons
```

```js
import '@iatec/nephos/tokens.css';
import '@iatec/nephos/nph-button';
```

To build and check the package from a clone: `npm run build:lib`, then
`npm run test:package` and `npm run pack:check`. The decision is P75, in
[`docs/decisoes-tecnicas.md`](docs/decisoes-tecnicas.md), which exists in English
only. The Azure Pipeline that publishes release candidates is defined in
[`azure-pipelines.yml`](azure-pipelines.yml); see [`docs/release.md`](docs/release.md).

## Technical decisions in force

Decisions P01, P02, P03, P17, P19, P20 and P21 are recorded in
[`docs/decisoes-tecnicas.md`](docs/decisoes-tecnicas.md).

**Status: adopted and technically reviewed**; the adoption and the review of
each one are recorded in `docs/decisoes-tecnicas.md`. The rules are to be
followed in current work, unless later technical guidance replaces them.

| | Subject | Decision |
|---|---|---|
| **P01** | Component encapsulation | Open Shadow DOM |
| **P02** | Customization and CSS surface | CSS custom properties as the public API; `::part` for internal parts; internal classes are not API |
| **P03** | Project layout | `packages/web-components/src/components/<nome>/` holding implementation, CSS, story and test together; `packages/web-components/src/tokens/` with `source` and `generated`; `packages/web-components/src/styles/`; `packages/web-components/src/shared/`; `docs/` |
| **P17** | Token format and consumption | JSON as the versioned source format; CSS custom properties as the generated format |
| **P19** | Storybook, tests and publishing | Keep `@storybook/web-components-vite`; build on CI for pull requests, as a private artifact |
| **P20** | Generation tool and theme contract | Style Dictionary v5; `data-nph-brand` and `data-nph-color-scheme` (`light`/`dark`); `com.iatec.nephos` namespace |
| **P21** | Technical plan for the first component | The `nph-icon` contract; strict TypeScript; stories next to the component; Vitest in browser mode |

That note carries the rationale, scope, impact and out-of-scope items for each
decision. It is the source of the rule: if it disagrees with this README, the
note prevails.

The package manager is **npm** and the Storybook framework is
**`@storybook/web-components-vite`**. Both started as bootstrap choices and were
confirmed by P19.

### What remains out of scope

Still outside the repository: public publishing and deployment.
Also out: the 20 primitives from P46 and, deferred to a future round, the
remaining primitives — deferred does not mean unused. All 11 effect styles stopped
being deferred on 03-09-2026 — the eight elevation levels and the three focus
rings.

## Sources of truth

| Subject | Source |
|---|---|
| Token values and visual decisions | Figma `DS-IA-NEPHOS 5.0` |
| Technical contract and usage rules | `design.md`, at the root of this repository |
| Versioned token values | `packages/web-components/src/tokens/source/*.tokens.json`; see [`docs/tokens.md`](docs/tokens.md) |
| Technical decisions P01, P02, P03, P17, P19, P20 and P21 | [`docs/decisoes-tecnicas.md`](docs/decisoes-tecnicas.md) |
| Governance, precedence and preflight | `GOVERNANCA.md` |
| Agent instructions | `AGENTS.md` and `CLAUDE.md` |
| Delivered implementation | Branch, commit, PR and Storybook in this repository |
| Spec sheet and selection rule for a piece | `fichas/<nome>.md`, with the template in `fichas/_modelo.md` |

Where something is missing or in conflict, do not invent a decision: stop and
ask for confirmation.

## Per-component flow

1. In Figma `DS-IA-NEPHOS 5.0`, clone the structurally equivalent component from
   the Obra UI kit.
2. Configure the piece using Nephos tokens only and get it visually approved in
   Figma.
3. Create or complete its spec sheet, covering variants, states, accessibility,
   relationships and anti-patterns.
4. Implement the Web Component in Lit in this repository.
5. Create stories for variants and states, and validate behavior, keyboard,
   focus and accessibility.

No component may be implemented in the repository before it is approved in
Figma.

Every pull request is reviewed by Copilot on GitHub, requested when it is
opened and again after each round of fixes; no human reviewer is requested.
Elvys or Helielton merges.

## First P0 slice

1. `nph-button`
2. `nph-label`
3. `nph-input`
4. `nph-field`
5. `nph-checkbox`

Other components are not part of P0 by default. The full v1 list — 75 public
components in 6 waves — was closed on 26-08-2026 and is kept outside this
repository.

## Taxonomy

| Level | Description |
|---|---|
| Component | A reusable, public, isolated piece. |
| Block | A reusable composition of components serving one interface function. |
| Layout | A recurring spatial structure of a screen. |
| Template | The structure of a flow or screen type, combining layouts and blocks. |

Blocks, layouts and templates may only be documented after being extracted from
a real screen or an approved mock.

## Language versions

This repository publishes its usage documentation in English, Portuguese (BR)
and Spanish. English is the source; see [`docs/i18n.md`](docs/i18n.md) for the
convention.

## License

Unlicense. See `LICENSE`.
