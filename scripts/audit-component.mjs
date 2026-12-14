/**
 * The mechanical audit of a component or a block (P155).
 *
 *   node scripts/audit-component.mjs nph-chip          one piece
 *   node scripts/audit-component.mjs --all             every piece, one line each, and the total
 *   node scripts/audit-component.mjs nph-chip --json   the findings as JSON
 *
 * It exits 1 when a piece has a violation (a file P03 asks for is missing, the sheet is missing or incomplete, a wrapper is missing, the
 * CSS writes a literal or a core token) and 0 otherwise, whatever the checks it lists. It writes nothing. A violation that a decision
 * allows is in `scripts/audit-component-exceptions.json`, with the reason. The skill `nephos-component-audit` starts from this output.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { allTags, audit, renderAudit } from './audit-component-lib.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EXCEPTIONS = 'scripts/audit-component-exceptions.json';
const exceptions = existsSync(join(root, EXCEPTIONS)) ? JSON.parse(readFileSync(join(root, EXCEPTIONS), 'utf8')).exceptions : [];
const json = process.argv.includes('--json');
const tag = process.argv.slice(2).find((argument) => !argument.startsWith('--'));

if (process.argv.includes('--all')) {
  const results = allTags(root).map((name) => audit(root, name, { exceptions }));
  let violations = 0;
  let checks = 0;
  for (const { located, findings } of results) {
    const v = findings.filter((finding) => finding.severity === 'violation').length;
    const c = findings.length - v;
    violations += v;
    checks += c;
    if (!json && v + c > 0) console.log(`${located.tag}: ${v} violation(s), ${c} check(s): ${[...new Set(findings.map((finding) => finding.code))].join(', ')}`);
  }
  const used = new Set(results.flatMap((result) => result.used));
  const unused = exceptions.filter((exception) => !used.has(exception));
  if (json) console.log(JSON.stringify(results.map(({ located, findings }) => ({ tag: located.tag, findings })), null, 2));
  else console.log(`\n${results.length} piece(s): ${violations} violation(s), ${checks} check(s).`);
  for (const exception of unused) console.error(`audit-component: the exception ${exception.tag} ${exception.code} matches no finding: remove it.`);
  process.exit(violations > 0 || unused.length > 0 ? 1 : 0);
}

if (tag === undefined) {
  console.error('audit-component: give the tag of a piece (nph-chip) or --all.');
  process.exit(2);
}
const result = audit(root, tag, { exceptions });
process.stdout.write(json ? `${JSON.stringify({ tag, findings: result.findings }, null, 2)}\n` : renderAudit(result));
process.exit(result.findings.some((finding) => finding.severity === 'violation') ? 1 : 0);
