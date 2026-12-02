/**
 * The two published packages move in lockstep (P144 item 7, P146, DSA-160).
 *
 * `@iatec/nephos` (`packages/web-components`) gives the version. `@iatec/nephos-angular` (`packages/angular`) takes the same
 * version, and its peer dependency on `@iatec/nephos` is that exact version, so a consumer never installs one package with
 * the other at a different release candidate. The same values are in the `packages/web-components` and `packages/angular` entries
 * of `package-lock.json`.
 *
 * `npm version` runs with `--workspaces-update=false`: after it moves `@iatec/nephos`, the exact peer of the Angular package still
 * names the old version, and the update that npm runs by default looks that version up in the registry and fails with 404. This
 * script then writes the Angular package and the lockfile, so the install that follows finds a consistent tree.
 *
 * Usage, from the root:
 *   node scripts/version-lockstep.mjs            writes the version and the peer of the Angular package, in its
 *                                                `package.json` and in the lockfile (`npm run version:rc` runs it
 *                                                after `npm version` moves `@iatec/nephos`)
 *   node scripts/version-lockstep.mjs --check    changes nothing; exits 1 and lists what differs
 *   node scripts/version-lockstep.mjs --self-test  runs the probes below and exits 1 if one is wrong
 *
 * The private packages (`@iatec/nephos-behaviors`, `@iatec/nephos-angular-poc`) are never published and do not take part.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const PEER = '@iatec/nephos';
const SOURCE_PACKAGE = 'packages/web-components/package.json';
const FOLLOWER_PACKAGE = 'packages/angular/package.json';
const LOCKFILE = 'package-lock.json';
const SOURCE_LOCK_ENTRY = 'packages/web-components';
const FOLLOWER_LOCK_ENTRY = 'packages/angular';
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

/**
 * Reads the three texts and says what differs from the lockstep. `texts` has `source`, `follower` and `lock`.
 * Returns the problems (empty when the packages are in lockstep) and the texts rewritten to the version of the source.
 */
export function lockstep({ source, follower, lock }) {
  const version = JSON.parse(source).version;
  if (typeof version !== 'string' || !SEMVER.test(version)) {
    throw new Error(`${SOURCE_PACKAGE} has no valid version (found ${JSON.stringify(version)}).`);
  }
  const followerJson = JSON.parse(follower);
  const lockJson = JSON.parse(lock);
  const entry = lockJson.packages?.[FOLLOWER_LOCK_ENTRY];
  const sourceEntry = lockJson.packages?.[SOURCE_LOCK_ENTRY];
  if (sourceEntry === undefined) throw new Error(`${LOCKFILE} has no "${SOURCE_LOCK_ENTRY}" entry. Run npm install.`);
  if (entry === undefined) throw new Error(`${LOCKFILE} has no "${FOLLOWER_LOCK_ENTRY}" entry. Run npm install.`);
  if (followerJson.peerDependencies?.[PEER] === undefined) {
    throw new Error(`${FOLLOWER_PACKAGE} has no peer dependency on ${PEER}.`);
  }
  if (entry.peerDependencies?.[PEER] === undefined) {
    throw new Error(`${LOCKFILE} has no peer dependency on ${PEER} in "${FOLLOWER_LOCK_ENTRY}". Run npm install.`);
  }

  const problems = [];
  const expect = (where, what, found) => {
    if (found !== version) problems.push(`${where}: ${what} is ${JSON.stringify(found)}, expected ${JSON.stringify(version)}`);
  };
  expect(`${LOCKFILE} "${SOURCE_LOCK_ENTRY}"`, 'version', sourceEntry.version);
  expect(FOLLOWER_PACKAGE, 'version', followerJson.version);
  expect(FOLLOWER_PACKAGE, `peerDependencies["${PEER}"]`, followerJson.peerDependencies[PEER]);
  expect(`${LOCKFILE} "${FOLLOWER_LOCK_ENTRY}"`, 'version', entry.version);
  expect(`${LOCKFILE} "${FOLLOWER_LOCK_ENTRY}"`, `peerDependencies["${PEER}"]`, entry.peerDependencies[PEER]);

  followerJson.version = version;
  followerJson.peerDependencies[PEER] = version;
  sourceEntry.version = version;
  entry.version = version;
  entry.peerDependencies[PEER] = version;
  /* `JSON.stringify` with two spaces is the format of both files: the lockfile round-trips byte for byte. */
  const write = (json) => `${JSON.stringify(json, null, 2)}\n`;
  return { version, problems, follower: write(followerJson), lock: write(lockJson) };
}

function selfTest() {
  const source = JSON.stringify({ name: PEER, version: '5.0.0-rc.5' });
  const follower = (version, peer) => JSON.stringify({ name: '@iatec/nephos-angular', version, peerDependencies: { [PEER]: peer, rxjs: '^7.8.2' } }, null, 2) + '\n';
  const lock = (version, peer, sourceLock = '5.0.0-rc.5') =>
    JSON.stringify({ packages: { [SOURCE_LOCK_ENTRY]: { version: sourceLock }, [FOLLOWER_LOCK_ENTRY]: { version, peerDependencies: { [PEER]: peer } } } }, null, 2) + '\n';
  const probes = [
    ['in lockstep: nothing differs', lockstep({ source, follower: follower('5.0.0-rc.5', '5.0.0-rc.5'), lock: lock('5.0.0-rc.5', '5.0.0-rc.5') }).problems.length === 0],
    ['an older version is found in the five places', lockstep({ source, follower: follower('5.0.0-rc.4', '5.0.0-rc.4'), lock: lock('5.0.0-rc.4', '5.0.0-rc.4', '5.0.0-rc.4') }).problems.length === 5],
    ['a lockfile entry of the source that lags is found alone', (() => {
      const { problems } = lockstep({ source, follower: follower('5.0.0-rc.5', '5.0.0-rc.5'), lock: lock('5.0.0-rc.5', '5.0.0-rc.5', '5.0.0-rc.4') });
      return problems.length === 1 && problems[0].includes('packages/web-components');
    })()],
    ['a peer that lags is found alone', (() => {
      const { problems } = lockstep({ source, follower: follower('5.0.0-rc.5', '5.0.0-rc.4'), lock: lock('5.0.0-rc.5', '5.0.0-rc.5') });
      return problems.length === 1 && problems[0].includes('peerDependencies');
    })()],
    ['a range in the peer is not the exact version', lockstep({ source, follower: follower('5.0.0-rc.5', '^5.0.0-rc.5'), lock: lock('5.0.0-rc.5', '5.0.0-rc.5') }).problems.length === 1],
    ['the rewrite moves the version and the peer, and keeps the other peers', (() => {
      const result = lockstep({ source, follower: follower('5.0.0-rc.4', '5.0.0-rc.4'), lock: lock('5.0.0-rc.4', '5.0.0-rc.4', '5.0.0-rc.4') });
      return result.follower === follower('5.0.0-rc.5', '5.0.0-rc.5') && result.lock === lock('5.0.0-rc.5', '5.0.0-rc.5');
    })()],
    ['a source with no version fails', (() => {
      try {
        lockstep({ source: '{}', follower: follower('1.0.0', '1.0.0'), lock: lock('1.0.0', '1.0.0') });
        return false;
      } catch (error) {
        return /no valid version/.test(error.message);
      }
    })()],
    ['a lockfile with no entry of the Angular package fails', (() => {
      try {
        lockstep({ source, follower: follower('5.0.0-rc.5', '5.0.0-rc.5'), lock: JSON.stringify({ packages: { [SOURCE_LOCK_ENTRY]: { version: '5.0.0-rc.5' } } }) });
        return false;
      } catch (error) {
        return /no "packages\/angular" entry/.test(error.message);
      }
    })()],
  ];
  const wrong = probes.filter(([, passed]) => !passed).map(([name]) => name);
  if (wrong.length > 0) {
    console.error(`version-lockstep self-test failed:\n${wrong.map((name) => `  - ${name}`).join('\n')}`);
    process.exit(1);
  }
  console.log(`version-lockstep self-test: ${probes.length} probes passed.`);
}

function main(argv) {
  if (argv.includes('--self-test')) return selfTest();
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const read = (path) => readFileSync(join(root, path), 'utf8');
  const result = lockstep({ source: read(SOURCE_PACKAGE), follower: read(FOLLOWER_PACKAGE), lock: read(LOCKFILE) });
  if (argv.includes('--check')) {
    if (result.problems.length > 0) {
      console.error(`The packages are not in lockstep with ${PEER}@${result.version}:\n${result.problems.map((line) => `  - ${line}`).join('\n')}\nRun npm run version:rc, or node scripts/version-lockstep.mjs after npm version.`);
      process.exit(1);
    }
    console.log(`Lockstep: @iatec/nephos and @iatec/nephos-angular are at ${result.version}, and the peer is that exact version.`);
    return;
  }
  writeFileSync(join(root, FOLLOWER_PACKAGE), result.follower);
  writeFileSync(join(root, LOCKFILE), result.lock);
  console.log(`Lockstep: @iatec/nephos-angular and its peer on ${PEER} are at ${result.version}.`);
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
