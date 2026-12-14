/**
 * What the React generator reads from the repository: the Custom Elements Manifest, the source of each component and `design.md`.
 *
 * The reading is the one the three wrapper generators share, `scripts/wrapper-read-lib.mjs` (P147 item 3, as amended on 14/12/2026): this
 * file binds it to the error class of the React generator and says what the React wrapper takes from it. The events and their `detail`
 * come from the source of the component, because the manifest names an event fired through a constant by the name of the constant and
 * gives it no type. The props need no reading: `createComponent` takes them from the class of the element.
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
export const GenerateError = createGenerateError('react');

const reader = createReader(GenerateError);
export const { findDeclaration, readEvents, checkManifestEvents, superclassChain, readBreakpoints } = reader;
export { className, exportedNames, GLOBAL_ATTRIBUTES, importedElementTypes, manifestTags, outputName, readNativeEvents };

/** The public properties of an element that can be written: no static, no read-only, no global attribute. They come from the manifest. */
export function readInputs(declaration) {
  return writableMembers(declaration).map((member) => member.name);
}

/**
 * Reads the sources of one element and returns the events its wrapper lists, checking everything it cannot resolve. React 19 never binds
 * `onInput` or `onChange` on a custom element (its change plugin knows only the native controls), so the wrapper binds them itself, and so
 * every other native event the element fires.
 */
export function resolveElement(tag, context) {
  const { declaration, events, native } = reader.resolveElementParts(tag, context, { native: true });
  return { tag, events, native, inputs: readInputs(declaration) };
}
