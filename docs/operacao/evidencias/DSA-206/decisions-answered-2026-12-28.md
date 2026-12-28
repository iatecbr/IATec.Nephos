```json
{
  "task": "DSA-206",
  "gate": "decisions-answered",
  "date": "2026-12-28",
  "owner": "helielton",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": null
}
```
# DSA-206 — `decisions-answered`
## The answers
On 2026-12-28, in the working session, Helielton answered the decisions of DSA-206 that are his:

> `use a a2ui oficial, se quiser use até a que tem o lit que ja integra também. implemente o protocolo no repositório para usar nossos componentes. use a recomendação. o resto use o recomendado.`

In English: use the official A2UI library, and also the one with Lit if useful; implement the protocol in the repository to use our components; take the recommendation, and the recommended answer for the rest.

Read with the direction of 2026-12-23 recorded in DSA-205 (the A2UI code stays in `@iatec/nephos`, inside the web component library, consumed by the wrappers):

| Decision | Answer | Where it is written |
|---|---|---|
| DP-A1, library | The official `@a2ui/web_core`, pinned (0.19.1) and bundled; the repository implements on top of it the part that renders the Nephos components. `@a2ui/lit` is allowed by the answer and is not bundled, because the host is `nph-a2ui-surface`. | P157, items 1 and 2 |
| DP-A2, versions | As recommended: v1.0 only. The reason is corrected by DSA-205. | P157, item 3 |
| DP-A3, location and exports | As recommended, in `@iatec/nephos`: `src/a2ui/`, `./a2ui` and `./a2ui/transports/*`, the host in `src/components/`. | P157, item 4 |
| DP-A5, transports | As recommended. | P157, item 6 |
| DP-A6, trust profiles | As recommended, with the URL policy applied by the repository. | P157, item 7 |
| DP-A7, artifacts | As recommended: out of 5.1. | P157, item 8 |
| DP-A8, framework packages | As recommended, and as directed on 2026-12-23. | P157, item 9 |

## What stays open
DP-A4 (the host without a visual of its own) is decided by Indiane, not by this answer. It moves to DSA-214, the task of the host, which was already blocked on it (blocker B2). P157 records it as open.
