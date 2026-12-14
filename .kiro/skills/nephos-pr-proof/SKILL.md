---
name: nephos-pr-proof
description: Decides how a change to the Nephos repository goes into v/5.0.0, by direct push or by pull request, and lists the proofs to run before the push or the merge. Use when about to commit, push or open a pull request, when asked what to run, whether a change needs a pull request or is ready to merge, and when answering a Copilot review. Covers task records, tokens, text fixes, component code, scripts, sheets, skills and configuration.
---
# Nephos: how a change goes in, and what proves it

This skill is for whoever changes the Nephos repository. It does not write the change. The rule is the section "Branch and pull request flow" of `AGENTS.md`, with `contributing.md`; if this text and the rule differ, the rule wins and this text is the one to fix.

## 1. Ask the script

Run `node scripts/pr-proof.mjs` from the root. It reads the files changed since the merge base with `origin/v/5.0.0`, staged, unstaged and new, and prints:

- the category of each file;
- the flow: direct push, or pull request and why;
- the categories whose flow is a judgment, which the script does not decide;
- the proofs, as commands, in the order they run.

It runs nothing. `--files a,b` answers for a list of paths, `--base <ref>` for another base, `--json` gives the plan as data. A base that is not a commit stops it: run `git fetch origin`.

## 2. Settle the judgment

The script says `pull request` when it is unsure, because the yardstick is risk: if the change, when wrong, breaks something or changes someone else's work, it goes through a pull request.

| The script lists | Ask | If yes |
|---|---|---|
| `docs` | Is it a text fix that changes no rule: an error, a link, a count or a status? | direct push, with `git diff --check` and `npm run test:naming`, and `npm run test:i18n` when the text has a translation |
| `decision` | Is it the record of a decision already approved, and not a new one? | direct push, with `node scripts/verificar-operacao.mjs` and `npm run test:naming` |
| `rules` | Is it only a count, a link or a status in `AGENTS.md`, `CLAUDE.md`, `contributing.md` or `GOVERNANCA.md`, and not what the rule commands? | direct push, as a text fix |

Any other answer, or no answer, is a pull request. A new decision is reviewed in the pull request that brings it: the merge is the approval.

## 3. Run the proofs

Copy this list and check each item off:

- [ ] The branch comes from `origin/v/5.0.0` and starts with `feat/`, `fix/`, `docs/` or `chore/`.
- [ ] Each proof of the script ran, in its order, and exited 0.
- [ ] When a proof failed, the cause was fixed and the proof ran again, and so did the ones before it that the fix could change.
- [ ] A proof that checks the method (a test of a script, a count) was not edited to make it pass: `AGENTS.md` says to fix the method and run it again before declaring a result.
- [ ] The commit messages are in Portuguese, `type(scope): short summary`, and the change is one commit per independent item.

A direct push is a single push for everything that goes that way. A pull request has the description of `contributing.md` (the goal and its limit, the files, the commands and their results, the evidence, the blocker left), and its title repeats the main commit.

## 4. Open and review the pull request

1. Push the branch and open the pull request to `v/5.0.0`.
2. In the same step request the review: `gh pr edit <number> --add-reviewer @copilot`.
3. Answer every review thread. A defect gets a fix and a regression test. A finding that cannot be acted on gets the reason. A finding that needs Indiane's decision becomes a pending decision, and the reply says so. Resolve a thread only when the fix is already in the pull request, or when the reply closes the matter.
4. After the fixes of a round, push and request the review again with the same command.
5. After any new commit, Copilot's included, run every proof again on the final head before the merge. The base broke twice when this was skipped (hotfixes #97 and #104).
6. The pull request is ready for the merge when the last Copilot review is of the current head and no actionable thread is open. Elvys or Helielton merges. The agent never merges its own pull request.

## 5. Report

Say the flow and why, each command that ran with its result, and each one that did not run with the reason. Do not write that a proof passed when it did not run.

## Stop and ask

- The branch is not the one the conversation assumed, or the base is not `origin/v/5.0.0`.
- The category is `unknown`: `AGENTS.md` has a list of places the agent may write, and outside it the agent stops and asks.
- A proof fails for a reason outside the change, such as a build that needs a credential: say so, and do not skip it.

Never push to `v/5.0.0` a change the script marks as a pull request, never force-push, and never skip a hook.
