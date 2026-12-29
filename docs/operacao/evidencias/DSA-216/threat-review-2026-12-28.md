```json
{
  "task": "DSA-216",
  "gate": "threat-review",
  "date": "2026-12-28",
  "owner": "helielton",
  "command": "npx vitest run --project behaviors packages/web-components/src/a2ui/core",
  "exit_code": 0,
  "sha": "1d91c617242b8d7e394541f1c19c1b1a98b27fe7",
  "external_origin": null
}
```
# DSA-216 — threat review

The threats of an agent that sends A2UI to a Nephos renderer, an agent that may be prompt-injected or hostile. Each row names the mitigation and the test. The tests are in `packages/web-components/src/a2ui/core/`: `url-policy.test.ts` (the official cases), `security.test.ts` and `core.test.ts`. A row marked **DOM** is mitigated where the catalog elements and the host render (DSA-211, DSA-214); its test is part of blocker B2.

| # | Threat | Mitigation | Test |
|---|---|---|---|
| T1 | A media URL sends data from the data model to any host (exfiltration). | The allowlist URL policy, with no host under `restricted` and `untrusted` until the application lists them; the catalog elements check each URL property with `core.urlPolicy` (DSA-211). | `url-policy.test.ts`, the 311 official steps; the profiles › applies restricted when none is given. The check by the elements: **DOM** |
| T2 | `javascript:`, `vbscript:`, `data:text/html`, an SVG `data:` URL or a URL with hidden characters runs script. | The baseline of the proposal, under every policy. | `url-policy.test.ts` (baseline cases); openUrl › blocks javascript: before any confirmation |
| T3 | `openUrl` opens a phishing page or a host off the list. | The navigation policy, then the profile: confirm (`restricted`), never (`untrusted`); the confirmation is the application's, the agent cannot skip it. | openUrl under the navigation policy (5 cases) |
| T4 | A report of a blocked URL leaks a token in its path or query. | The warning carries only `redactUrl`, and stays local. | openUrl › blocks … and reports it redacted; `url-policy.test.ts`, the redaction cases |
| T5 | A message too large, too many messages, surfaces or components exhaust the page (denial of service). | The limits of the profile, checked before the library applies a message. | the limits (5 cases) |
| T6 | A very deep tree or a reference cycle overflows the stack or draws forever. | The depth limit, checked without recursion; a cycle is refused under every profile. | the limits › stops a tree deeper than the limit; checks the depth of a very long chain (100,000); refuses a reference cycle |
| T7 | An untrusted agent opens a modal over the application, or asks for a component the profile does not allow. | `blockedComponents`; the message is refused whole. | the blocked components and actions › refuses a message that uses a blocked component |
| T8 | An untrusted agent triggers an action the application does not expect. | `actions`: only the listed names reach the agent; the rest stays local and is reported. | keeps in the renderer an action the profile does not list; sends an action the profile lists |
| T9 | A password typed in an obscured field, or a value the application marks sensitive, reaches the agent, by an action, a `formatString`, `sendDataModel` or an error that echoes it. | Redaction in everything the core sends; `sendDataModel` ignored under `untrusted`. | sensitive data never reaches the agent (5 cases, a short secret among them) |
| T10 | A sensitive value reaches a log. | The core logs nothing; a scenario with a secret in an error, a path and an action leaves no trace of it in the console of the library. | sensitive data › the logs hold no value of a sensitive field |
| T11 | A message of another protocol version takes a code path the renderer does not test. | Only v1.0 is applied. | core.test.ts › rejects a message of another protocol version |
| T12 | A malformed or hostile message crashes the core or leaves a surface broken. | Each message is applied alone; a failure changes nothing. | fuzz: 4 runs of 1,500 random messages (three profiles), with `__proto__` keys, deep values, scripts in strings and unknown components |
| T13 | An `on*` attribute, raw HTML or a free CSS string reaches the DOM. | No HTML path (DP-S3): text and markdown become nodes built by Lit; no property becomes an attribute or a style without the mapping of its element. | **DOM** (B2) |
| T14 | The credentials of the transport reach the agent's payload or the core. | They stay inside the transport (DSA-209). | transports.test.ts › keeps its credentials (each transport) |

Out of this review, as the task says: the authentication of the agent and of the user, which belong to the transport and the application.

Merged in PR #355 on 2026-12-29 (12:58:06Z), at commit `1d91c61`, by `helifiora`; the head `a2c71dc` is an ancestor of the integration branch. The first run of its CI (build 673229) failed on a 60 s timeout of the `Documentation` story of `nph-scheduler`, which the pull request does not touch, on an agent with a load of 88 on 8 cores; the test stage, run again with no change, passed. **No review is recorded on the pull request.**
