/**
 * What the Vue generator reads from the repository: the Custom Elements Manifest, the source of each component and `design.md`.
 *
 * The reading is the one the three wrapper generators share, `scripts/wrapper-read-lib.mjs` (P151 item 3, as amended on 14/12/2026): this
 * file binds it to the error class of the Vue generator and says what the Vue wrapper takes from it. The events and their `detail` come
 * from the source of the component, because the manifest names an event fired through a constant by the name of the constant and gives it
 * no type. The properties and the boolean ones come from the manifest: the wrapper sets each one as a property of the element (P151).
 */
import {
  className,
  createGenerateError,
  createReader,
  exportedNames,
  GLOBAL_ATTRIBUTES,
  importedElementTypes,
  manifestTags,
  outputName,
  readNativeEvents,
  writableMembers,
} from '../../../../scripts/wrapper-read-lib.mjs';

/** Thrown for every input the generator cannot resolve; the message names the element. */
export const GenerateError = createGenerateError('vue');

const reader = createReader(GenerateError);
export const { findDeclaration, readEvents, checkManifestEvents, superclassChain, readBreakpoints } = reader;
export { className, exportedNames, GLOBAL_ATTRIBUTES, importedElementTypes, manifestTags, outputName, readNativeEvents };

/** The public properties of an element that can be written: no static, no read-only, no global attribute. They come from the manifest. */
export function readInputs(declaration) {
  return writableMembers(declaration).map((member) => member.name);
}

/**
 * The writable public properties of the element whose type is `boolean`. Vue passes a bare attribute, `<nph-button disabled>`, as an empty
 * string, and an empty string is false as a property: the wrapper turns it into `true` for these, as Vue does for a native element.
 */
export function readBooleans(declaration) {
  return writableMembers(declaration)
    .filter((member) => /^boolean(\s*\|\s*undefined)?$/.test(member.type?.text ?? ''))
    .map((member) => member.name);
}

/**
 * Reads the sources of one element and returns the events its wrapper lists, checking everything it cannot resolve. The wrapper filters
 * each native event the element fires to the event of the element itself, as it does the `nph-` events (P151).
 */
export function resolveElement(tag, context) {
  const { declaration, events, native } = reader.resolveElementParts(tag, context, { native: true });
  return { tag, events, native, inputs: readInputs(declaration), booleans: readBooleans(declaration) };
}
