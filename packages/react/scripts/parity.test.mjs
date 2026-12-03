/**
 * What the React package and the Angular package must agree on (P147). The two are generated apart and share no code, so this is the
 * test that stops them from drifting: the same elements, the elements that draw links from data, and the events of the form controls.
 *
 * Run with: node --test scripts/parity.test.mjs (inside packages/react), part of npm run test:react.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { nativePropName } from './generate.mjs';

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const angularRoot = join(packageRoot, '..', 'angular');
const read = (...path) => readFileSync(join(...path), 'utf8');

/* The blocks sit in `src/blocs` here and in `blocs/` there (DSA-163); the components in `src/elements` and at the package root. */
const reactElements = [
  ...readdirSync(join(packageRoot, 'src', 'elements')),
  ...readdirSync(join(packageRoot, 'src', 'blocs')),
].sort();
const foldersWithDirective = (root) =>
  readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(root, entry.name, `${entry.name}.directive.ts`)))
    .map((entry) => entry.name);
const angularElements = [...foldersWithDirective(angularRoot), ...foldersWithDirective(join(angularRoot, 'blocs'))].sort();

describe('the elements', () => {
  it('are the same ones the Angular package has a directive for', () => {
    assert.deepEqual(reactElements, angularElements);
  });

  it('have the same entry points as the Angular package, one per element', () => {
    const exportsOf = (file) =>
      Object.keys(JSON.parse(read(file)).exports)
        .filter((key) => key.startsWith('./nph-'))
        .sort();
    const react = JSON.parse(read(packageRoot, 'package.json')).exports;
    assert.ok('./nph-*' in react, 'the React package exposes the elements with one pattern');
    assert.deepEqual(exportsOf(join(angularRoot, 'package.json')), reactElements.map((tag) => `./${tag}`));
  });
});

describe('the elements that draw links from data', () => {
  it('are the same ones the Angular generator applies NphRouterLinks to', () => {
    const angular = read(angularRoot, 'scripts', 'generate.mjs').match(/export const ROUTER_LINK_TAGS = \[([^\]]*)\]/)?.[1];
    const react = read(packageRoot, 'src', 'router', 'link-navigation.ts').match(/ROUTER_LINK_TAGS: ReadonlySet<string> = new Set\(\[([^\]]*)\]\)/)?.[1];
    assert.ok(angular && react, 'both lists are found');
    const tags = (text) => [...text.matchAll(/'(nph-[\w-]+)'/g)].map((match) => match[1]).sort();
    assert.deepEqual(tags(react), tags(angular));
  });
});

describe('the form controls', () => {
  const table = JSON.parse(read(angularRoot, 'scripts', 'form-controls.json')).controls;
  const controls = Object.entries(table).filter(([, entry]) => entry.kind !== 'none');

  it('take, as a prop, each event the Angular control listens to', () => {
    for (const [tag, entry] of controls) {
      const wrapper = read(packageRoot, 'src', existsSync(join(packageRoot, 'src', 'blocs', tag)) ? 'blocs' : 'elements', tag, `${tag}.ts`);
      for (const name of [...(entry.events ?? []), ...(entry.native ?? [])]) {
        assert.match(wrapper, new RegExp(`${nativePropName(name)}: '${name}' as EventName<Event>`), `${tag} lacks ${name}`);
      }
    }
  });

  it('take, as a prop, each property that holds the value', () => {
    const manifest = JSON.parse(read(packageRoot, '..', 'web-components', 'dist', 'custom-elements.json'));
    const members = (tag) => {
      for (const module of manifest.modules) {
        for (const declaration of module.declarations ?? []) {
          if (declaration.tagName === tag) return new Set((declaration.members ?? []).map((member) => member.name));
        }
      }
      return new Set();
    };
    for (const [tag, entry] of controls) {
      for (const name of entry.properties ?? []) assert.ok(members(tag).has(name), `${tag} has no property ${name}`);
    }
  });
});
