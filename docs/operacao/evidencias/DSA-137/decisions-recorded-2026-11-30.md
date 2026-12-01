```json
{
  "task": "DSA-137",
  "gate": "decisions-recorded",
  "date": "2026-11-30",
  "owner": "helielton",
  "command": "node scripts/verificar-operacao.mjs",
  "exit_code": 0,
  "sha": "940c4819",
  "external_origin": null
}
```

# DSA-137 — the differences between the copies, answered, 2026-11-30

Each difference that `DSA-135` kept as an option of `@iatec/nephos-behaviors` has an answer. Given by Helielton on
2026-11-30, with one rule: nothing the design owner defined changes behavior.

| # | Answer | Where it is defined | Code |
|---|---|---|---|
| D-1 | Each component keeps its wait; `timeout` is optional, 500 ms by default | P91, P138 (500 ms); P126 (`nph-menubar`, 1000 ms) | `TYPEAHEAD_TIMEOUT`; no component changes |
| D-2 | One letter in `nph-tree` | P118 | none |
| D-3 | The three menus keep `start: 'index'`; the specification does not define a search of several letters with no focused item | P92, P113, P126 | none |
| D-4 | `nph-tree` and `nph-tree-select` do not skip a disabled item in the typeahead | P118, P126 | none |
| D-5 | `nph-radio` keeps no right-to-left mirroring | `fichas/nph-radio.md`, P82 | none |
| D-6 | The best option, chosen by the agent and approved by Helielton: `isComposing(event)` in `@iatec/nephos-behaviors/dom`, `event.isComposing \|\| event.keyCode === 229`, used by the 15 keydown handlers that already guarded `isComposing`. The design defines nothing for it | — | `packages/behaviors/src/dom/composition.ts`; the handlers of `nph-select`, `nph-combobox`, `nph-multi-combobox`, `nph-tree-select`, `nph-command`, `nph-dropdown-menu`, `nph-context-menu`, `nph-menubar`, `nph-input`, `nph-input-otp` and `nph-slider`, each with a regression test that fails when the `keyCode` check is removed |
| D-7 | No asterisk and no typeahead in the treegrid | P101 item 4 | none |

`nph-tree`, `nph-tabs`, `nph-toolbar`, `nph-toggle-group` and `nph-radio` have no text field and were left alone for D-6.
The code of D-6 is in pull request 2 of `DSA-135`, in the commit that adds `composition.ts`.
