/**
 * The exceptions of npm run test:naming, as cspell settings (imported by cspell.config.yaml).
 *
 * A Portuguese name that scripts/language-exceptions.json or scripts/naming-exceptions.json accepts in a
 * file is accepted by cspell in the same file, so the two proofs read one list. The two exception files
 * themselves accept every listed name, since each reason cites the names of its entry.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => JSON.parse(readFileSync(join(root, 'scripts', name), 'utf8'));
const entries = [...read('language-exceptions.json'), ...read('naming-exceptions.json')];
/* A name may be a phrase or carry punctuation (`*.tsx`); cspell checks words, so a name gives its words. */
const words = (names) => [...new Set(names.flatMap((name) => name.split(/[^\p{L}\p{M}'’-]+/u)).filter((word) => /\p{L}/u.test(word)))];
const byFile = new Map();
for (const entry of entries) {
  if (typeof entry.file !== 'string' || !Array.isArray(entry.names)) continue;
  byFile.set(entry.file, [...(byFile.get(entry.file) ?? []), ...entry.names]);
}

export default {
  version: '0.2',
  globRoot: root,
  overrides: [
    ...[...byFile].map(([file, names]) => ({ filename: file, words: words(names) })),
    { filename: 'scripts/{naming,language}-exceptions.json', words: words(entries.flatMap((entry) => entry.names ?? [])) },
  ],
};
