# DSA-166 — proof that the text in the slot names the native button, 2026-12-02
Recorded by Kiro, the agent Helielton operates. The script is `docs/operacao/evidencias/DSA-166/slot-name-proof.mjs`; run it from the root with `node`.
## What was checked
A custom element with an open shadow root holds a native `<button>` that contains a `<slot>`, and a hidden `<span>` that the button points to with
`aria-describedby`. This is the same shape `nph-button` renders today, with `<slot>` where it draws `<span class="text">`. The element is read in Chromium
(Playwright 1.62) through the accessibility tree of the browser (`Accessibility.getFullAXTree`), not through a test library.
## Result
| Light DOM written by the consumer | Accessible name | Source of the name | Accessible description |
|---|---|---|---|
| `<x-button>Salvar</x-button>` | `Salvar` | contents | `Salva o rascunho` |
| `<x-button><span>Enviar</span> pedido</x-button>` | `Enviar pedido` | contents | `Salva o rascunho` |
## What it shows
1. The name of the native button is computed from its contents on the flat tree, so the text the consumer writes in the slot is the name. `nph-button` does not
   need to copy it into a property, and does not need `aria-labelledby` or `aria-label` for the button with text.
2. `aria-describedby` is not the carrier of the name. It stays what it is today: it points to the hidden `description` text, and the description is read
   next to the name (`description` column). Moving the text into the slot does not touch it.
3. A text with markup (`<span>Enviar</span> pedido`) also names the button, which the string property `text` cannot hold.
## What it does not show
- It does not prove `nph-button` itself: the change is not built. The tests of the task must repeat this proof on the real element, in the three browsers
  the repository runs.
- It does not cover the icon-only button, where the name is `label` (P86) and the slot stays empty.
- It does not cover how the 54 files that use `nph-button` change; that is the scope of the task.
