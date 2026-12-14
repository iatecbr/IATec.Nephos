/**
 * What a change to this repository has to prove, and how it goes in (P155).
 *
 * `AGENTS.md`, under "Branch and pull request flow", says what goes by direct push to `v/5.0.0` (a task record, a token, a text fix, the record
 * of a decision already approved) and what goes by pull request (everything else), and which proof each direct push needs. A pull request
 * needs the proofs of what it touches. This file reads the list of changed files and says, with no model involved, which flow it is, which
 * category each file is in, and the commands to run. Whether a text fix changes a rule is a judgment, and it says so instead of guessing.
 *
 * The risk yardstick of `AGENTS.md` decides what is unsure: when in doubt, a pull request.
 */

/** A category: the proofs of what it holds, and whether a change made only of it may go by direct push. */
export const CATEGORIES = {
  operation: {
    direct: true,
    what: 'a task or its evidence in docs/operacao/',
    proofs: ['node scripts/verificar-operacao.mjs', 'npm run test:naming'],
  },
  tokens: {
    direct: true,
    what: 'the token sources and the CSS generated from them',
    proofs: ['npm run build:tokens', 'npm run test:tokens', 'npm test', 'npm run typecheck', 'npm run test:i18n'],
  },
  decision: {
    direct: 'judgment',
    what: 'docs/decisoes-tecnicas.md: the record of a decision already approved goes by push, a new decision by pull request',
    proofs: ['node scripts/verificar-operacao.mjs', 'npm run test:naming'],
  },
  docs: {
    direct: 'judgment',
    what: 'a document: a text fix that changes no rule (an error, a link, a count, a status) goes by push, any other change by pull request',
    proofs: ['git diff --check', 'npm run test:naming', 'npm run test:i18n'],
  },
  rules: {
    direct: 'judgment',
    what: 'AGENTS.md, CLAUDE.md, contributing.md or GOVERNANCA.md: a count, a link or a status is a text fix and goes by push; what the rule commands goes by pull request',
    proofs: ['git diff --check', 'npm run test:naming', 'npm run test:spelling', 'npm run test:i18n'],
  },
  sheet: {
    direct: false,
    what: 'a component sheet in fichas/',
    proofs: ['npm run generate:skills:check', 'npm run test:skills', 'npm run test:naming', 'npm run test:spelling', 'node scripts/verificar-operacao.mjs'],
  },
  component: {
    direct: false,
    what: 'a component or a block: code, CSS, story and test',
    proofs: [
      'npm run build:lib',
      'npm test',
      'npm run typecheck',
      'npm run lint',
      'npm run test:i18n',
      'npm run test:naming',
      'npm run test:spelling',
      'node scripts/verificar-operacao.mjs',
      'npm run generate:wrappers:check',
      'npm run generate:skills:check',
      'npm run test:skills',
      'npm run build-storybook',
    ],
  },
  behaviors: {
    direct: false,
    what: 'the behaviors package',
    proofs: ['npm test', 'npm run typecheck', 'npm run lint', 'npm run test:naming'],
  },
  wrappers: {
    direct: false,
    what: 'the Angular, React or Vue package, or its proof application',
    proofs: ['npm run build:lib', 'npm run generate:wrappers:check', 'npm run test:angular', 'npm run test:react', 'npm run test:vue', 'npm run lint', 'npm run test:naming'],
  },
  scripts: {
    direct: false,
    what: 'a script, a generator or a validation',
    proofs: ['npm run typecheck', 'npm run lint', 'npm run test:naming', 'npm run test:spelling'],
  },
  storybook: {
    direct: false,
    what: 'Storybook: its configuration, its dictionary or its stories outside a component',
    proofs: ['npm run build-storybook', 'npm run test:i18n', 'npm run test:naming'],
  },
  skills: {
    direct: false,
    what: 'a skill of the consumer, in skills/',
    proofs: ['npm run test:skills', 'npm run generate:skills:check', 'npm run evaluate:skills'],
  },
  'dev-skills': {
    direct: false,
    what: 'a skill of the contributor, in .kiro/skills/',
    proofs: ['npm run test:dev-skills', 'npm run test:naming', 'npm run test:spelling'],
  },
  config: {
    direct: false,
    what: 'a dependency, a configuration, the pipeline or a hook',
    proofs: ['npm run typecheck', 'npm run lint', 'npm run version:check', 'npm run test:naming'],
  },
  apps: {
    direct: false,
    what: 'a proof application',
    proofs: ['npm run build:poc', 'npm run build:react-poc', 'npm run build:vue-poc', 'npm run lint'],
  },
  unknown: {
    direct: false,
    what: 'a path no rule names: AGENTS.md says to stop and ask before writing outside its list',
    proofs: ['git diff --check'],
  },
};

/** The proofs that follow from the script a change touches, beyond those of its category. */
const SCRIPT_PROOFS = [
  [/^scripts\/wrapper-/, ['npm run test:generators', 'npm run generate:wrappers:check']],
  [/^scripts\/(skill-|generate-skill-references)/, ['npm run test:skills', 'npm run generate:skills:check']],
  [/^scripts\/lint-/, ['npm run test:lint']],
  [/^scripts\/(pr-proof|audit-component|dev-skills)/, ['npm run test:dev-skills']],
  [/^scripts\/(build-tokens|tokens-lib|test-invariance)/, ['npm run test:tokens']],
  [/^scripts\/verificar-operacao\.mjs$/, ['node scripts/verificar-operacao.mjs']],
  [/^scripts\/spec-lib\.mjs$/, ['node scripts/verificar-operacao.mjs']],
  [/^scripts\/(test-i18n|language-)/, ['npm run test:i18n']],
  [/^packages\/(angular|react|vue)\/scripts\//, ['npm run generate:wrappers:check']],
  [/^packages\/web-components\/scripts\//, ['npm run test:package']],
];

/** The category of one path, relative to the root of the repository. The order is the order of the rules: the first that matches. */
export function categoryOf(path) {
  if (path.startsWith('docs/operacao/')) return 'operation';
  if (/^packages\/web-components\/src\/tokens\/(source\/[^/]+\.tokens\.json|generated\/tokens\.css)$/.test(path)) return 'tokens';
  if (path === 'docs/decisoes-tecnicas.md') return 'decision';
  if (['AGENTS.md', 'CLAUDE.md', 'contributing.md', 'GOVERNANCA.md'].includes(path)) return 'rules';
  if (path.startsWith('fichas/')) return 'sheet';
  if (/^packages\/web-components\/src\/(components|blocs)\//.test(path)) return 'component';
  if (/^packages\/web-components\/src\/(shared|styles|tokens)\//.test(path)) return 'component';
  if (path.startsWith('packages/behaviors/')) return 'behaviors';
  if (/^packages\/[a-z-]+\/scripts\//.test(path) || path.startsWith('scripts/')) return 'scripts';
  if (/^packages\/(angular|react|vue)\/(?!package\.json|tsconfig|angular\.json|ng-package\.json)/.test(path)) return 'wrappers';
  if (path.startsWith('.storybook/') || path.startsWith('stories/')) return 'storybook';
  if (path.startsWith('skills/')) return 'skills';
  if (path.startsWith('.kiro/skills/')) return 'dev-skills';
  if (path.startsWith('.kiro/') || /^azure-pipelines.*\.yml$/.test(path)) return 'config';
  if (/^(package\.json|package-lock\.json|tsconfig[^/]*\.json|vitest[^/]*\.ts|cspell\.config\.yaml|\.oxlintrc\.json|\.npmrc[^/]*|\.gitignore|\.gitattributes|\.editorconfig)$/.test(path)) return 'config';
  if (/^packages\/[^/]+\/(package\.json|tsconfig[^/]*\.json|vite[^/]*\.ts|vitest[^/]*\.ts|[a-z-]+\.config\.[a-z]+|angular\.json|ng-package\.json)$/.test(path)) return 'config';
  if (path.startsWith('apps/')) return 'apps';
  if (/^(README[^/]*\.md|design\.md|docs\/[^/]+\.md|docs\/(storybook|validation)\/)/.test(path)) return 'docs';
  return 'unknown';
}

/** The order the commands run in: what builds comes before what tests the build. */
const ORDER = [
  'npm run build:tokens',
  'npm run build:lib',
  'npm run generate:wrappers:check',
  'node scripts/verificar-operacao.mjs',
  'npm run test:tokens',
  'npm test',
  'npm run typecheck',
  'npm run lint',
  'npm run test:lint',
  'npm run test:generators',
  'npm run test:dev-skills',
  'npm run test:i18n',
  'npm run test:naming',
  'npm run test:spelling',
  'npm run test:angular',
  'npm run test:react',
  'npm run test:vue',
  'npm run generate:skills:check',
  'npm run test:skills',
  'npm run evaluate:skills',
  'npm run build-storybook',
  'npm run test:package',
  'npm run version:check',
  'npm run build:poc',
  'npm run build:react-poc',
  'npm run build:vue-poc',
  'npm run lint:ratchet',
  'git diff --check',
];

const rank = (command) => {
  const at = ORDER.indexOf(command);
  return at === -1 ? ORDER.length : at;
};

/**
 * What a list of changed files has to prove. `flow` is `direct-push` only when every file is in a category that goes by push with no
 * judgment; `pull-request` otherwise. `judgment` lists the categories whose flow depends on what the change says.
 */
export function plan(files) {
  const byCategory = new Map();
  for (const file of [...new Set(files)].toSorted((a, b) => a.localeCompare(b))) {
    const category = categoryOf(file);
    byCategory.set(category, [...(byCategory.get(category) ?? []), file]);
  }
  const categories = [...byCategory.keys()].toSorted((a, b) => a.localeCompare(b));
  const goesByPush = categories.length > 0 && categories.every((category) => CATEGORIES[category].direct === true);
  const judgment = categories.filter((category) => CATEGORIES[category].direct === 'judgment');
  const forced = categories.filter((category) => CATEGORIES[category].direct === false);
  const proofs = new Set();
  for (const category of categories) for (const command of CATEGORIES[category].proofs) proofs.add(command);
  for (const [pattern, commands] of SCRIPT_PROOFS) {
    if (files.some((file) => pattern.test(file))) for (const command of commands) proofs.add(command);
  }
  if (categories.length > 0) proofs.add('git diff --check');
  const flow = goesByPush ? 'direct-push' : 'pull-request';
  /* The count of the lint warnings needs the builds, so it comes after them. */
  if (flow === 'pull-request' && ['component', 'wrappers', 'behaviors', 'scripts', 'apps', 'storybook'].some((category) => byCategory.has(category))) proofs.add('npm run lint:ratchet');
  return {
    flow,
    categories,
    files: Object.fromEntries(byCategory),
    judgment,
    forced,
    proofs: [...proofs].toSorted((a, b) => rank(a) - rank(b)),
  };
}

/** The text the command prints. */
export function render(result, { base = 'origin/v/5.0.0' } = {}) {
  if (result.categories.length === 0) return 'No file changed: nothing to prove.\n';
  const lines = [`Changed: ${Object.values(result.files).flat().length} file(s) in ${result.categories.length} category(ies).`];
  for (const category of result.categories) lines.push(`  ${category}: ${result.files[category].length} file(s), ${CATEGORIES[category].what}`);
  lines.push('');
  if (result.flow === 'direct-push') {
    lines.push(`Flow: direct push to v/5.0.0, after the proofs below pass, in a single push. (Anything that breaks or changes another person's work is a pull request; when in doubt, a pull request.)`);
  } else if (result.forced.length > 0) {
    lines.push(`Flow: pull request from a short branch off ${base} to v/5.0.0, because of ${result.forced.join(', ')}.`);
  } else {
    lines.push(`Flow: pull request, because the change is in a category that goes by push only when it changes no rule (${result.judgment.join(', ')}); when in doubt, a pull request.`);
  }
  if (result.judgment.length > 0) {
    lines.push('Judgment, not decided here:');
    for (const category of result.judgment) lines.push(`  ${category}: ${CATEGORIES[category].what}.`);
  }
  lines.push('', 'Proofs, in this order, each exiting 0:', ...result.proofs.map((command, index) => `  ${index + 1}. ${command}`));
  if (result.flow === 'pull-request') {
    lines.push(
      '',
      'Then: push the branch, open the pull request in Portuguese with the five parts of contributing.md, and request the review with `gh pr edit <number> --add-reviewer @copilot`.',
      'After any new commit, Copilot\'s included, run every proof again on the final head before the merge. Elvys or Helielton merges; the agent does not.',
    );
  }
  return `${lines.join('\n')}\n`;
}
