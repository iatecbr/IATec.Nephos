/**
 * What the Vue package must agree on with the Angular and the React packages (P151). The three are generated apart, each from its own render, so
 * this is the test that stops them from drifting: the same elements, the elements that draw links from data, and the controls that
 * take part in a form, each of which has a `v-model` here.
 *
 * Run with: node --test scripts/parity.test.mjs (inside packages/vue), part of npm run test:vue.
 */
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  angularFormControls,
  angularRouterLinkList,
  directiveElements,
  elementEntryPoints,
  read,
  tagsIn,
  wrapperElements,
  wrapperRouterLinkList,
  wrapperSource,
} from '../../../scripts/wrapper-parity-lib.mjs';
import { listenerName } from './generate.mjs';
const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const angularRoot = join(packageRoot, '..', 'angular');
const reactRoot = join(packageRoot, '..', 'react');
/* The blocks sit in `src/blocs` here and in the React package, and in `blocs/` in the Angular one (DSA-163). */
const vueElements = wrapperElements(packageRoot);
const angularElements = directiveElements(angularRoot);
describe('the elements', () => {
  it('are the same ones the Angular package has a directive for, and the React package a component', () => {
    assert.deepEqual(vueElements, angularElements);
    assert.deepEqual(vueElements, wrapperElements(reactRoot));
  });
  it('have the same entry points as the Angular package, one per element', () => {
    const vue = JSON.parse(read(packageRoot, 'package.json')).exports;
    assert.ok('./nph-*' in vue, 'the Vue package exposes the elements with one pattern');
    assert.deepEqual(elementEntryPoints(join(angularRoot, 'package.json')), vueElements.map((tag) => `./${tag}`));
  });
});
describe('the elements that draw links from data', () => {
  it('are the same ones the Angular generator applies NphRouterLinks to, and the React package listens to', () => {
    const angular = angularRouterLinkList(angularRoot);
    const vue = wrapperRouterLinkList(packageRoot);
    const react = wrapperRouterLinkList(reactRoot);
    assert.ok(angular && vue && react, 'the three lists are found');
    assert.deepEqual(tagsIn(vue), tagsIn(angular));
    assert.deepEqual(tagsIn(vue), tagsIn(react));
  });
});
describe('the form controls', () => {
  const vue = JSON.parse(read(packageRoot, 'scripts', 'v-model.json')).controls;
  const controls = angularFormControls(angularRoot);
  it('each take v-model, so no control the Angular package binds to a form is left without one', () => {
    for (const [tag] of controls) assert.ok(vue[tag], `${tag} is a form control of the Angular package and has no v-model in scripts/v-model.json`);
  });
  it('are listed in the v-model table only when they are an element', () => {
    for (const tag of Object.keys(vue)) assert.ok(vueElements.includes(tag), `${tag} is in scripts/v-model.json and is not an element`);
  });
  it('filter, as a listener, each event the Angular control listens to', () => {
    for (const [tag, entry] of controls) {
      const wrapper = wrapperSource(packageRoot, tag);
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
