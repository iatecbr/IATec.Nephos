/**
 * Lists the hand-written skill text that a change to a sheet or to a component can make wrong (P152, amendment of 14/12/2026).
 *
 *   node scripts/skill-impact.mjs               what changed since the last commit, in the working tree
 *   node scripts/skill-impact.mjs --base <ref>  what changed since a commit or a branch, for example origin/v/5.0.0 in a pull request
 *
 * It is the command of the hook `.kiro/hooks/review-skills-on-api-change.json`, which runs it after the agent saves a sheet or a
 * component. It does not read the file that was saved: it compares the contract of each sheet and the public surface of each source
 * with the base, so it gives the same answer for any save. It prints nothing when no piece changed and always exits 0, so that the
 * output of the hook reaches the agent as context; an unexpected failure exits 1 with the reason.
 */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyze } from './skill-impact-lib.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const at = process.argv.indexOf('--base');
const base = at === -1 ? 'HEAD' : process.argv[at + 1];
if (base === undefined || base.startsWith('--')) {
  console.error('skill-impact: --base needs a commit or a branch.');
  process.exit(1);
}
try {
  process.stdout.write(analyze(root, base).text);
} catch (error) {
  console.error(`skill-impact: ${error.message}`);
  process.exit(1);
}
