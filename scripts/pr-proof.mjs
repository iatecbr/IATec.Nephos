/**
 * Says how a change goes into `v/5.0.0` and which proofs it needs (P155).
 *
 *   node scripts/pr-proof.mjs                       the files changed since the merge base with origin/v/5.0.0, staged, unstaged and new
 *   node scripts/pr-proof.mjs --base <ref>          the same, against another base
 *   node scripts/pr-proof.mjs --files a,b,c         a list of paths, with no git: for a question, and for the tests
 *   node scripts/pr-proof.mjs --json                the plan as JSON
 *
 * It prints the category of each file, the flow (direct push or pull request), what is a judgment of whoever makes the change, and the
 * commands, in the order they run. It runs none of them. The rules are `scripts/pr-proof-lib.mjs`, tested against the table of `AGENTS.md`.
 */
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { plan, render } from './pr-proof-lib.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argument = (name) => {
  const at = process.argv.indexOf(name);
  return at === -1 ? undefined : process.argv[at + 1];
};
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

function changedFiles(base) {
  const files = new Set();
  try {
    const mergeBase = git('merge-base', base, 'HEAD').trim();
    for (const file of git('diff', '--name-only', `${mergeBase}...HEAD`).split('\n')) if (file !== '') files.add(file);
  } catch {
    throw new Error(`${base} is not a commit or a branch of this repository: run git fetch origin, or pass --base.`);
  }
  for (const line of git('status', '--porcelain', '--untracked-files=all').split('\n')) {
    if (line === '') continue;
    /* `R  old -> new`: the new path is the file. */
    files.add(line.slice(3).split(' -> ').pop().replace(/^"|"$/g, ''));
  }
  return [...files];
}

try {
  const base = argument('--base') ?? 'origin/v/5.0.0';
  const listed = argument('--files');
  const files = listed === undefined ? changedFiles(base) : listed.split(',').filter(Boolean);
  const result = plan(files);
  process.stdout.write(process.argv.includes('--json') ? `${JSON.stringify(result, null, 2)}\n` : render(result, { base }));
} catch (error) {
  console.error(`pr-proof: ${error.message}`);
  process.exit(1);
}
