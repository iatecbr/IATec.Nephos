/**
 * What the parity tests of `packages/react` and `packages/vue` read from the three wrapper packages to compare them: the elements each one
 * has, the elements that draw links from data, the form controls of the Angular table and the source of a wrapper. The tests assert; this
 * file only reads, so the two tests ask the same question the same way.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const read = (...path) => readFileSync(join(...path), 'utf8');

/** The elements a React or Vue package has a wrapper for: the folders of `src/elements` and of `src/blocs` (DSA-163), sorted. */
export function wrapperElements(root) {
  return [...readdirSync(join(root, 'src', 'elements')), ...readdirSync(join(root, 'src', 'blocs'))].sort();
}

/** The elements the Angular package has a directive for: the folders at its root and in `blocs/`, sorted. */
export function componentElements(angularRoot) {
  const withComponent = (root) =>
    readdirSync(root, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && existsSync(join(root, entry.name, `${entry.name}.component.ts`)))
      .map((entry) => entry.name);
  return [...withComponent(angularRoot), ...withComponent(join(angularRoot, 'blocs'))].sort();
}

/** The `./nph-` entry points of a `package.json`, sorted. */
export function elementEntryPoints(packageJsonPath) {
  return Object.keys(JSON.parse(readFileSync(packageJsonPath, 'utf8')).exports)
    .filter((key) => key.startsWith('./nph-'))
    .sort();
}

/** The text of the list of tags the Angular generator applies `NphRouterLinks` to. */
export const angularRouterLinkList = (angularRoot) =>
  read(angularRoot, 'scripts', 'generate.mjs').match(/export const ROUTER_LINK_TAGS = \[([^\]]*)\]/)?.[1];

/** The text of the list of tags a React or Vue package listens to for links drawn from data. */
export const wrapperRouterLinkList = (root) =>
  read(root, 'src', 'router', 'link-navigation.ts').match(/ROUTER_LINK_TAGS: ReadonlySet<string> = new Set\(\[([^\]]*)\]\)/)?.[1];

/** The `nph-` tags in a list written as source text, sorted. */
export const tagsIn = (text) => [...text.matchAll(/'(nph-[\w-]+)'/g)].map((match) => match[1]).sort();

/** The entries of the form table of the Angular package that are a control, as `[tag, entry]`. */
export function angularFormControls(angularRoot) {
  const table = JSON.parse(read(angularRoot, 'scripts', 'form-controls.json')).controls;
  return Object.entries(table).filter(([, entry]) => entry.kind !== 'none');
}

/** The source of the wrapper of an element, in `src/blocs` or in `src/elements`. */
export function wrapperSource(root, tag) {
  return read(root, 'src', existsSync(join(root, 'src', 'blocs', tag)) ? 'blocs' : 'elements', tag, `${tag}.ts`);
}

/** The names of the members of an element in the Custom Elements Manifest, or an empty set when the element is not there. */
export function manifestMembers(manifest, tag) {
  for (const module of manifest.modules) {
    for (const declaration of module.declarations ?? []) {
      if (declaration.tagName === tag) return new Set((declaration.members ?? []).map((member) => member.name));
    }
  }
  return new Set();
}
