```json
{
  "task": "DSA-204",
  "gate": "review-and-merge",
  "date": "2026-12-23",
  "owner": "helifiora",
  "command": "git merge-base --is-ancestor 295b93a01d78139c99e01c3be2f75c1f8d62da14 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "baca1d1cae90b58e9f34f8117db76246af3bc676",
  "external_origin": null
}
```
# DSA-204 — `review-and-merge`
PR #348 (`feat/dsa-203-204-stack-grid`) implemented nph-grid and nph-grid-item in the contract accepted in Figma on 2026-12-23
(documentation frame `9035:26`, set `9033:387`): the components, CSS, tests, Validation stories, the Storybook
dictionary in en, pt-BR and es, the sheets `fichas/nph-stack.md` and `fichas/nph-grid.md`, their generated Metadata
and skill references, and the wrappers for Angular, React and Vue. It is one pull request for DSA-203 and DSA-204.
In this task: the lines of `fichas/nph-card.md` that left the layout of a collection to the product now point to the `nph-grid`.
It was merged on 2026-12-23 (19:24:09Z), at commit `baca1d1`, by `helifiora`. The PR head, `295b93a`, is an
ancestor of the tip of the integration branch.
## How the review went
**No review is recorded on the pull request.** The GitHub API lists no review on PR #348, although the Copilot review
was requested after each push, so there is no Copilot review to cite and no thread to answer. The rule of `AGENTS.md`
(Copilot reviews every pull request, and the merge waits for the last review of the current head) is not evidenced
for this PR. This record states that gap and does not fill it.
## The pipeline at the PR head
On `295b93a` the Azure pipeline passed: the Build stage, the Test stage and the Storybook pipeline. An earlier build of
this PR (670170) failed the Test stage. Its log needs a login and was not read, so the failing step is not confirmed
from the log. Running the steps of the job locally, only `npm run test:skills` failed: the fixture of the skill
generator did not know the new child pieces. `91954f94` fixed it and `295b93a0` fixed a naming exception and two
template warnings. The next build passing is what confirms the fix.
## Command
`git merge-base --is-ancestor 295b93a01d78139c99e01c3be2f75c1f8d62da14 origin/v/5.0.0` exits 0.
## Known limits
- The tests check the text of the media queries of the bands (48, 64, 80 and 100 rem), not the layout at each window width.
- The weight follows the accepted board (flex-grow). The official A2UI Lit renderer may use `flex: N`; this is not verified against
  the basic catalog schema and is the first thing the A2UI spike checks.
