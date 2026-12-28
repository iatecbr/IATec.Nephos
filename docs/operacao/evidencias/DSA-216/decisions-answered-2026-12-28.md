```json
{
  "task": "DSA-216",
  "gate": "decisions-answered",
  "date": "2026-12-28",
  "owner": "helielton",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": null
}
```
# DSA-216 — `decisions-answered`
## The answer
On 2026-12-28, in the working session, Helielton answered DP-S1, DP-S2 and DP-S3:

> `responda com as recomendações e continue a implementar o restante`

In English: answer with the recommendations and go on implementing the rest. The decisions of Indiane (DP-D1 to DP-D11 of DSA-207, DP-A4 of DSA-214) are not his, and stay open.

## What was decided
| Decision | Answer | Where it is applied |
|---|---|---|
| DP-S1, the profiles and their limits | As recommended in the task | `src/a2ui/core/profiles.ts` (`A2UI_TRUST_PROFILES`), `guard.ts`, `navigation.ts`; P157, item 7 |
| DP-S2, sensitive data | As recommended in the task | `src/a2ui/core/sensitive.ts`, the `onMessage` and the `rendererDataModel` of the core; P157, item 7 |
| DP-S3, Text and markdown | As recommended: no HTML path, no DOMPurify | The Text element of the catalog (DSA-211); P157, item 7 |

## How it was applied
- "The most restrictive one applies when nothing is configured" (P157, item 7) is read as the most restrictive configuration an application did not loosen: `restricted` is the default and, with no configuration, it allows no remote URL and opens no URL without a confirmation. `untrusted` is stricter, and an application chooses it.
- A reference cycle is refused under every profile, `trusted` included: neither the library at 0.19.1 nor the earlier core refused it, and the renderer would draw an endless tree. This was found by the test of the cycle.
- A secret shorter than four characters is replaced only where a value equals it; from four characters on, inside a text too. Inside a text, a secret of one character would match every such character of every message.
