/**
 * The count of what Oxlint reports as a warning, kept from growing (P154).
 *
 * The repository was linted for the first time with the rules of the skill `nephos-code-style`, and what those rules report in code that
 * was written before them is a warning, not an error, so a pull request is not blocked by a file it did not write. A warning that nobody
 * counts only grows, so `scripts/lint-baseline.json` holds how many there are of each rule, and `npm run lint:ratchet` fails when a rule
 * has more than that, or when a rule that was not there appears. A rule with fewer is good news: the baseline is written again, lower,
 * and never higher without a flag that says so.
 */

/** The warnings of an Oxlint JSON report, by rule. A report with no rule (an unused directive) is counted under `(directive)`. */
export function countWarnings(diagnostics) {
  const counts = {};
  for (const diagnostic of diagnostics) {
    if (diagnostic.severity !== 'warning') continue;
    const rule = diagnostic.code ?? '(directive)';
    counts[rule] = (counts[rule] ?? 0) + 1;
  }
  return Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)));
}

/** The errors of a report: the ones that stop the check whatever the baseline says. */
export function errorsOf(diagnostics) {
  return diagnostics.filter((diagnostic) => diagnostic.severity === 'error');
}

/**
 * Compares the counts of now with the baseline: `raised` (more than the baseline, or a rule the baseline does not have), `lowered`
 * and `gone` (a rule that reports nothing any more). `ok` is true when nothing was raised.
 */
export function compare(counts, baseline) {
  const raised = [];
  const lowered = [];
  const gone = [];
  for (const [rule, count] of Object.entries(counts)) {
    const was = baseline[rule] ?? 0;
    if (count > was) raised.push({ rule, was, count });
    else if (count < was) lowered.push({ rule, was, count });
  }
  for (const [rule, was] of Object.entries(baseline)) if (counts[rule] === undefined) gone.push({ rule, was, count: 0 });
  return { raised, lowered, gone, ok: raised.length === 0 };
}

/** The text of the baseline file: the versions of the tools that counted, and the counts. */
export function renderBaseline(counts, versions) {
  return `${JSON.stringify({ tools: versions, warnings: counts }, null, 2)}\n`;
}

/** What the command says about a comparison. */
export function describe(result, { updated = false } = {}) {
  const line = ({ rule, was, count }) => `  ${rule}: ${was} -> ${count}`;
  const lines = [];
  if (result.raised.length > 0) {
    lines.push('Warnings above the baseline (fix them, or the file you changed is the one that added them):', ...result.raised.map(line));
  }
  if (result.lowered.length + result.gone.length > 0) {
    lines.push(updated ? 'Warnings below the baseline, written to it:' : 'Warnings below the baseline: run npm run lint:ratchet -- --update to keep the gain:', ...[...result.lowered, ...result.gone].map(line));
  }
  return lines.join('\n');
}
