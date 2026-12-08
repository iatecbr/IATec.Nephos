/**
 * The published packages move in lockstep (P144 item 7, P146, DSA-160; React and Vue joined them in P153).
 *
 * `@iatec/nephos` (`packages/web-components`) gives the version. The follower packages `@iatec/nephos-angular`
 * (`packages/angular`), `@iatec/nephos-react` (`packages/react`) and `@iatec/nephos-vue` (`packages/vue`) take the same
 * version, and the peer dependency of each on `@iatec/nephos` is that exact version, so a consumer never installs one package
 * with another at a different release candidate. The same values are in the entries of each package in `package-lock.json`.
 *
 * `npm version` runs with `--workspaces-update=false`: after it moves `@iatec/nephos`, the exact peer of each follower still
 * names the old version, and the update that npm runs by default looks that version up in the registry and fails with 404. This
 * script then writes the followers and the lockfile, so the install that follows finds a consistent tree.
 *
 * Usage, from the root:
 *   node scripts/version-lockstep.mjs            writes the version and the peer of every follower, in its
 *                                                `package.json` and in the lockfile (`npm run version:rc` runs it
 *                                                after `npm version` moves `@iatec/nephos`)
 *   node scripts/version-lockstep.mjs --check    changes nothing; exits 1 and lists what differs
 *   node scripts/version-lockstep.mjs --self-test  runs the probes below and exits 1 if one is wrong
 *
 * The private packages (`@iatec/nephos-behaviors` and the three proof apps) are never published and do not take part.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const PEER = '@iatec/nephos';
const SOURCE_PACKAGE = 'packages/web-components/package.json';
/** The follower packages, by folder. The folder is also the key of the package in the lockfile. */
export const FOLLOWERS = ['packages/angular', 'packages/react', 'packages/vue'];
const LOCKFILE = 'package-lock.json';
const SOURCE_LOCK_ENTRY = 'packages/web-components';
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const packageFile = (folder) => `${folder}/package.json`;

/**
 * Reads the texts and says what differs from the lockstep. `texts` has `source`, `lock` and `followers`, a map from the folder
 * of each follower to the text of its `package.json`.
 * Returns the problems (empty when the packages are in lockstep) and the texts rewritten to the version of the source.
 */
export function lockstep({ source, followers, lock }) {
  const version = JSON.parse(source).version;
  if (typeof version !== 'string' || !SEMVER.test(version)) {
    throw new Error(`${SOURCE_PACKAGE} has no valid version (found ${JSON.stringify(version)}).`);
  }
  const lockJson = JSON.parse(lock);
  const sourceEntry = lockJson.packages?.[SOURCE_LOCK_ENTRY];
  if (sourceEntry === undefined) throw new Error(`${LOCKFILE} has no "${SOURCE_LOCK_ENTRY}" entry. Run npm install.`);

  const problems = [];
  const expect = (where, what, found) => {
    if (found !== version) problems.push(`${where}: ${what} is ${JSON.stringify(found)}, expected ${JSON.stringify(version)}`);
  };
  expect(`${LOCKFILE} "${SOURCE_LOCK_ENTRY}"`, 'version', sourceEntry.version);
  sourceEntry.version = version;

  const written = {};
  for (const folder of Object.keys(followers)) {
    const json = JSON.parse(followers[folder]);
    const entry = lockJson.packages?.[folder];
    if (entry === undefined) throw new Error(`${LOCKFILE} has no "${folder}" entry. Run npm install.`);
    if (json.peerDependencies?.[PEER] === undefined) throw new Error(`${packageFile(folder)} has no peer dependency on ${PEER}.`);
    if (entry.peerDependencies?.[PEER] === undefined) {
      throw new Error(`${LOCKFILE} has no peer dependency on ${PEER} in "${folder}". Run npm install.`);
    }
    expect(packageFile(folder), 'version', json.version);
    expect(packageFile(folder), `peerDependencies["${PEER}"]`, json.peerDependencies[PEER]);
    expect(`${LOCKFILE} "${folder}"`, 'version', entry.version);
    expect(`${LOCKFILE} "${folder}"`, `peerDependencies["${PEER}"]`, entry.peerDependencies[PEER]);
    json.version = version;
    json.peerDependencies[PEER] = version;
    entry.version = version;
    entry.peerDependencies[PEER] = version;
    /* `JSON.stringify` with two spaces is the format of every file: the lockfile round-trips byte for byte. */
    written[folder] = `${JSON.stringify(json, null, 2)}\n`;
  }
  return { version, problems, followers: written, lock: `${JSON.stringify(lockJson, null, 2)}\n` };
}

function selfTest() {
  const source = JSON.stringify({ name: PEER, version: '5.0.0-rc.5' });
  const follower = (name, version, peer) => JSON.stringify({ name, version, peerDependencies: { [PEER]: peer, rxjs: '^7.8.2' } }, null, 2) + '\n';
  const NAMES = { 'packages/angular': '@iatec/nephos-angular', 'packages/react': '@iatec/nephos-react', 'packages/vue': '@iatec/nephos-vue' };
  /** One entry per follower, each at `version` with `peer`; `overrides` changes one folder as `[version, peer]`. */
  const texts = (version, peer, overrides = {}, sourceLock = version) => {
    const followers = {};
    const packages = { [SOURCE_LOCK_ENTRY]: { version: sourceLock } };
    for (const folder of FOLLOWERS) {
      const [v, p] = overrides[folder] ?? [version, peer];
      followers[folder] = follower(NAMES[folder], v, p);
      packages[folder] = { version: v, peerDependencies: { [PEER]: p } };
    }
    return { source, followers, lock: JSON.stringify({ packages }, null, 2) + '\n' };
  };
  const probes = [
    ['in lockstep: nothing differs', lockstep(texts('5.0.0-rc.5', '5.0.0-rc.5')).problems.length === 0],
    ['an older version is found in every place (1 + 4 per follower)', lockstep({ ...texts('5.0.0-rc.4', '5.0.0-rc.4') }).problems.length === 1 + 4 * FOLLOWERS.length],
    ['a lockfile entry of the source that lags is found alone', (() => {
      const { problems } = lockstep(texts('5.0.0-rc.5', '5.0.0-rc.5', {}, '5.0.0-rc.4'));
      return problems.length === 1 && problems[0].includes('packages/web-components');
    })()],
    ['a peer that lags in one follower is found, in the file and in the lockfile, and names the follower', (() => {
      const { problems } = lockstep(texts('5.0.0-rc.5', '5.0.0-rc.5', { 'packages/react': ['5.0.0-rc.5', '5.0.0-rc.4'] }));
      return problems.length === 2 && problems.every((line) => line.includes('packages/react') && line.includes('peerDependencies'));
    })()],
    ['a version that lags in the Vue package is found', (() => {
      const { problems } = lockstep(texts('5.0.0-rc.5', '5.0.0-rc.5', { 'packages/vue': ['5.0.0-rc.4', '5.0.0-rc.5'] }));
      return problems.length === 2 && problems.every((line) => line.includes('packages/vue'));
    })()],
    ['a range in the peer is not the exact version', lockstep(texts('5.0.0-rc.5', '^5.0.0-rc.5')).problems.length === 2 * FOLLOWERS.length],
    ['the rewrite moves the version and the peer of every follower, and keeps the other peers', (() => {
      const result = lockstep(texts('5.0.0-rc.4', '5.0.0-rc.4'));
      const expected = texts('5.0.0-rc.5', '5.0.0-rc.5');
      return FOLLOWERS.every((folder) => result.followers[folder] === expected.followers[folder]) && result.lock === expected.lock;
    })()],
    ['a source with no version fails', (() => {
      try {
        lockstep({ ...texts('1.0.0', '1.0.0'), source: '{}' });
        return false;
      } catch (error) {
        return /no valid version/.test(error.message);
      }
    })()],
    ['a lockfile with no entry of a follower fails and names it', (() => {
      try {
        const { followers } = texts('5.0.0-rc.5', '5.0.0-rc.5');
        lockstep({ source, followers, lock: JSON.stringify({ packages: { [SOURCE_LOCK_ENTRY]: { version: '5.0.0-rc.5' } } }) });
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
  const followers = Object.fromEntries(FOLLOWERS.map((folder) => [folder, read(packageFile(folder))]));
  const result = lockstep({ source: read(SOURCE_PACKAGE), followers, lock: read(LOCKFILE) });
  const names = FOLLOWERS.map((folder) => JSON.parse(followers[folder]).name).join(', ');
  if (argv.includes('--check')) {
    if (result.problems.length > 0) {
      console.error(`The packages are not in lockstep with ${PEER}@${result.version}:\n${result.problems.map((line) => `  - ${line}`).join('\n')}\nRun npm run version:rc, or node scripts/version-lockstep.mjs after npm version.`);
      process.exit(1);
    }
    console.log(`Lockstep: ${PEER} and ${names} are at ${result.version}, and the peer is that exact version.`);
    return;
  }
  for (const folder of FOLLOWERS) writeFileSync(join(root, packageFile(folder)), result.followers[folder]);
  writeFileSync(join(root, LOCKFILE), result.lock);
  console.log(`Lockstep: ${names} and their peer on ${PEER} are at ${result.version}.`);
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
