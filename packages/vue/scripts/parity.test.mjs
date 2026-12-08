/**
 * What the Vue package must agree on with the Angular and the React packages (P151). The three are generated apart and share no code, so
 * this is the test that stops them from drifting: the same elements, the elements that draw links from data, and the controls that
 * take part in a form, each of which has a `v-model` here.
 *
 * Run with: node --test scripts/parity.test.mjs (inside packages/vue), part of npm run test:vue.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { listenerName } from './generate.mjs';
const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const angularRoot = join(packageRoot, '..', 'angular');
const reactRoot = join(packageRoot, '..', 'react');
const read = (...path) => readFileSync(join(...path), 'utf8');
/* The blocks sit in `src/blocs` here and in the React package, and in `blocs/` in the Angular one (DSA-163). */
const elementsOf = (root) => [...readdirSync(join(root, 'src', 'elements')), ...readdirSync(join(root, 'src', 'blocs'))].sort();
const vueElements = elementsOf(packageRoot);
const foldersWithDirective = (root) =>
  readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(root, entry.name, `${entry.name}.directive.ts`)))
    .map((entry) => entry.name);
const angularElements = [...foldersWithDirective(angularRoot), ...foldersWithDirective(join(angularRoot, 'blocs'))].sort();
describe('the elements', () => {
  it('are the same ones the Angular package has a directive for, and the React package a component', () => {
    assert.deepEqual(vueElements, angularElements);
    assert.deepEqual(vueElements, elementsOf(reactRoot));
  });
  it('have the same entry points as the Angular package, one per element', () => {
    const vue = JSON.parse(read(packageRoot, 'package.json')).exports;
    assert.ok('./nph-*' in vue, 'the Vue package exposes the elements with one pattern');
    const angular = Object.keys(JSON.parse(read(angularRoot, 'package.json')).exports)
      .filter((key) => key.startsWith('./nph-'))
      .sort();
    assert.deepEqual(angular, vueElements.map((tag) => `./${tag}`));
  });
});
describe('the elements that draw links from data', () => {
  it('are the same ones the Angular generator applies NphRouterLinks to, and the React package listens to', () => {
    const angular = read(angularRoot, 'scripts', 'generate.mjs').match(/export const ROUTER_LINK_TAGS = \[([^\]]*)\]/)?.[1];
    const pattern = /ROUTER_LINK_TAGS: ReadonlySet<string> = new Set\(\[([^\]]*)\]\)/;
    const vue = read(packageRoot, 'src', 'router', 'link-navigation.ts').match(pattern)?.[1];
    const react = read(reactRoot, 'src', 'router', 'link-navigation.ts').match(pattern)?.[1];
    assert.ok(angular && vue && react, 'the three lists are found');
    const tags = (text) => [...text.matchAll(/'(nph-[\w-]+)'/g)].map((match) => match[1]).sort();
    assert.deepEqual(tags(vue), tags(angular));
    assert.deepEqual(tags(vue), tags(react));
  });
});
describe('the form controls', () => {
  const angular = JSON.parse(read(angularRoot, 'scripts', 'form-controls.json')).controls;
  const vue = JSON.parse(read(packageRoot, 'scripts', 'v-model.json')).controls;
  const controls = Object.entries(angular).filter(([, entry]) => entry.kind !== 'none');
  const wrapperOf = (tag) => read(packageRoot, 'src', existsSync(join(packageRoot, 'src', 'blocs', tag)) ? 'blocs' : 'elements', tag, `${tag}.ts`);
  it('each take v-model, so no control the Angular package binds to a form is left without one', () => {
    for (const [tag] of controls) assert.ok(vue[tag], `${tag} is a form control of the Angular package and has no v-model in scripts/v-model.json`);
  });
  it('are listed in the v-model table only when they are an element', () => {
    for (const tag of Object.keys(vue)) assert.ok(vueElements.includes(tag), `${tag} is in scripts/v-model.json and is not an element`);
  });
  it('filter, as a listener, each event the Angular control listens to', () => {
    for (const [tag, entry] of controls) {
      const wrapper = wrapperOf(tag);
      for (const name of [...(entry.events ?? []), ...(entry.native ?? [])]) {
        assert.match(wrapper, new RegExp(`native: \\[[^\\]]*'${name}'`), `${tag} lacks ${listenerName(name)}`);
      }
    }
  });
  it('hold, in the model, a property the Angular control writes, and update on an event the Angular control listens to', () => {
    for (const [tag, entry] of controls) {
      const properties = new Set(entry.properties ?? []);
      const events = new Set([...(entry.events ?? []), ...(entry.native ?? [])]);
      for (const model of vue[tag].models) {
        if (model.kind === 'radio') continue;
        assert.ok(properties.has(model.prop), `${tag}: the model "${model.name}" holds "${model.prop}", which the Angular control does not write`);
        assert.ok(events.has(model.event), `${tag}: the model "${model.name}" updates on "${model.event}", which the Angular control does not listen to`);
      }
    }
  });
});
