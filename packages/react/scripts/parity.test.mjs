/**
 * What the React package and the Angular package must agree on (P147). The two are generated apart, each from its own render, so this is the
 * test that stops them from drifting: the same elements, the elements that draw links from data, and the events of the form controls.
 *
 * Run with: node --test scripts/parity.test.mjs (inside packages/react), part of npm run test:react.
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
  manifestMembers,
  read,
  tagsIn,
  wrapperElements,
  wrapperRouterLinkList,
  wrapperSource,
} from '../../../scripts/wrapper-parity-lib.mjs';
import { nativePropName } from './generate.mjs';
const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const angularRoot = join(packageRoot, '..', 'angular');
/* The blocks sit in `src/blocs` here and in `blocs/` there (DSA-163); the components in `src/elements` and at the package root. */
const reactElements = wrapperElements(packageRoot);
const angularElements = directiveElements(angularRoot);
describe('the elements', () => {
  it('are the same ones the Angular package has a directive for', () => {
    assert.deepEqual(reactElements, angularElements);
  });
  it('have the same entry points as the Angular package, one per element', () => {
    const react = JSON.parse(read(packageRoot, 'package.json')).exports;
    assert.ok('./nph-*' in react, 'the React package exposes the elements with one pattern');
    assert.deepEqual(elementEntryPoints(join(angularRoot, 'package.json')), reactElements.map((tag) => `./${tag}`));
  });
});
describe('the elements that draw links from data', () => {
  it('are the same ones the Angular generator applies NphRouterLinks to', () => {
    const angular = angularRouterLinkList(angularRoot);
    const react = wrapperRouterLinkList(packageRoot);
    assert.ok(angular && react, 'both lists are found');
    assert.deepEqual(tagsIn(react), tagsIn(angular));
  });
});
describe('the form controls', () => {
  const controls = angularFormControls(angularRoot);
  it('take, as a prop, each event the Angular control listens to', () => {
    for (const [tag, entry] of controls) {
      const wrapper = wrapperSource(packageRoot, tag);
      for (const name of [...(entry.events ?? []), ...(entry.native ?? [])]) {
        assert.match(wrapper, new RegExp(`${nativePropName(name)}: '${name}' as EventName<Event>`), `${tag} lacks ${name}`);
      }
    }
  });
  it('take, as a prop, each property that holds the value', () => {
    const manifest = JSON.parse(read(packageRoot, '..', 'web-components', 'dist', 'custom-elements.json'));
    for (const [tag, entry] of controls) {
      for (const name of entry.properties ?? []) assert.ok(manifestMembers(manifest, tag).has(name), `${tag} has no property ${name}`);
    }
  });
});
