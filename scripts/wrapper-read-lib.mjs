/**
 * What the three wrapper generators read from the repository: the Custom Elements Manifest, the source of each component and
 * `design.md`. It is the one reader of `packages/angular`, `packages/react` and `packages/vue` (P146 item 11, P147 item 3 and P151
 * item 3, as amended by P147), so a fix to how an event, a property or a breakpoint is read is made once.
 *
 * Nothing here knows the output: how a wrapper is written stays in the generator of each package. The functions that fail do so with the
 * error class of the generator that calls them, so a message still names the command that failed (`[generate:react] nph-tabs: ...`).
 * Those functions come from `createReader(GenerateError)`; the ones that read and cannot fail are plain exports.
 *
 * The events and their `detail` come from the source of the component, because the manifest names an event fired through a constant by
 * the name of the constant and gives it no type. The properties come from the manifest.
 */
import ts from 'typescript';

/** The error class of one generator: the message names the command and the element. */
export function createGenerateError(generator) {
  return class GenerateError extends Error {
    constructor(tag, message) {
      super(`[generate:${generator}] ${tag}: ${message}`);
      this.name = 'GenerateError';
    }
  };
}

/** `nph-togglebutton` becomes `NphTogglebutton`, the name of the class of the element. */
export function className(tag) {
  return tag
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

/** `nph-change` becomes `nphChange`, the name of the output. */
export function outputName(event) {
  return event.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
}

/** The tag of every custom element of the manifest, sorted: each one has a wrapper. */
export function manifestTags(manifest) {
  const tags = [];
  for (const module of manifest.modules ?? []) {
    for (const declaration of module.declarations ?? []) {
      if (declaration.customElement === true && typeof declaration.tagName === 'string') tags.push(declaration.tagName);
    }
  }
  return [...new Set(tags)].sort();
}

/** Global attributes of every HTML element: each framework already types and binds them, so they are never a property a wrapper adds. */
export const GLOBAL_ATTRIBUTES = new Set(['id', 'class', 'style', 'slot', 'hidden', 'title', 'tabindex', 'tabIndex', 'role', 'dir', 'lang', 'inert']);

/**
 * The public members of an element that can be written: no static, no read-only, no global attribute. The manifest writes
 * `privacy: "public"` on each of them.
 */
export function writableMembers(declaration) {
  return (declaration.members ?? []).filter(
    (member) =>
      member.kind === 'field' &&
      member.privacy === 'public' &&
      member.static !== true &&
      member.readonly !== true &&
      !GLOBAL_ATTRIBUTES.has(member.name),
  );
}

/** The string constants declared at the top level of a source file, by name. */
function topLevelStrings(source) {
  const strings = new Map();
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement) || (statement.declarationList.flags & ts.NodeFlags.Const) === 0) {
      continue;
    }
    for (const declaration of statement.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.initializer && ts.isStringLiteralLike(declaration.initializer)) {
        strings.set(declaration.name.text, declaration.initializer.text);
      }
    }
  }
  return strings;
}

/**
 * The names a source imports from the module of another element (`../nph-pagination/nph-pagination`), by name, with
 * the tag of that element. An event whose detail type lives in another element is imported from that element.
 */
export function importedElementTypes(sourceText, fileName = 'source.ts') {
  const source = ts.createSourceFile(fileName, sourceText, ts.ScriptTarget.Latest, true);
  const imported = new Map();
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteralLike(statement.moduleSpecifier)) continue;
    const tag = statement.moduleSpecifier.text.match(/^\.\.\/([\w-]+)\/\1(?:\.js)?$/)?.[1];
    const bindings = statement.importClause?.namedBindings;
    if (tag === undefined || bindings === undefined || !ts.isNamedImports(bindings)) continue;
    for (const element of bindings.elements) imported.set(element.name.text, tag);
  }
  return imported;
}

/** Every name the published module of the element exports, read from its declaration file. */
export function exportedNames(declarationText) {
  const source = ts.createSourceFile('module.d.ts', declarationText, ts.ScriptTarget.Latest, true);
  const names = new Set();
  for (const statement of source.statements) {
    if (ts.isExportDeclaration(statement) && statement.exportClause && ts.isNamedExports(statement.exportClause)) {
      for (const element of statement.exportClause.elements) names.add(element.name.text);
    }
    const exported = ts.canHaveModifiers(statement)
      ? ts.getModifiers(statement)?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
      : false;
    if (exported && 'name' in statement && statement.name && ts.isIdentifier(statement.name)) {
      names.add(statement.name.text);
    }
    if (exported && ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name)) names.add(declaration.name.text);
      }
    }
  }
  return names;
}

/**
 * The native events an element fires: each `new Event('name')` and `new CustomEvent('name')` whose name is not an `nph-` event, written
 * as a string or as a string constant of the file.
 */
export function readNativeEvents(sourceText, fileName = 'source.ts') {
  const source = ts.createSourceFile(fileName, sourceText, ts.ScriptTarget.Latest, true);
  const strings = topLevelStrings(source);
  const names = new Set();
  const visit = (node) => {
    if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && ['Event', 'CustomEvent'].includes(node.expression.text)) {
      const [argument] = node.arguments ?? [];
      const name =
        argument && ts.isStringLiteralLike(argument) ? argument.text : argument && ts.isIdentifier(argument) ? strings.get(argument.text) : undefined;
      if (name !== undefined && !name.startsWith('nph-')) names.add(name);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return [...names];
}

/** Every event name the source fires, through `new Event(name)` or `new CustomEvent(name)`, by string or constant: the `nph-` events and the native ones. */
export function firedEvents(sourceText) {
  const source = ts.createSourceFile('source.ts', sourceText, ts.ScriptTarget.Latest, true);
  const strings = topLevelStrings(source);
  const names = new Set();
  const visit = (node) => {
    if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && ['Event', 'CustomEvent'].includes(node.expression.text)) {
      const [argument] = node.arguments ?? [];
      if (argument && ts.isStringLiteralLike(argument)) names.add(argument.text);
      else if (argument && ts.isIdentifier(argument) && strings.has(argument.text)) names.add(strings.get(argument.text));
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return names;
}

/**
 * The readers that fail, bound to the error class of one generator. `resolveElementParts` is the whole reading of one element: the
 * declaration, the `nph-` events of the element and of its superclasses with the module each detail type is imported from, and,
 * when asked, the native events.
 */
export function createReader(GenerateError) {
  /** The declaration of the element in the manifest, found by its tag. */
  function findDeclaration(manifest, tag) {
    for (const module of manifest.modules ?? []) {
      for (const declaration of module.declarations ?? []) {
        if (declaration.customElement === true && declaration.tagName === tag) {
          return declaration;
        }
      }
    }
    throw new GenerateError(tag, 'the element is not in the Custom Elements Manifest. Run npm run build:lib first.');
  }

  /**
   * The events the source fires: each `new CustomEvent<Detail>(name, ...)`. Only the `nph-` events become outputs: a
   * native event, such as `change` or `input`, is never an output (P146 item 6), so `(change)` fires once.
   */
  function readEvents(tag, sourceText, fileName = `${tag}.ts`) {
    const source = ts.createSourceFile(fileName, sourceText, ts.ScriptTarget.Latest, true);
    const strings = topLevelStrings(source);
    const events = new Map();
    const where = (node) => `line ${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;

    /**
     * A method that only forwards its parameter as the name of the event, `fire<T>(name: string, detail: T)`: the name
     * is read at each call, `this.fire<Detail>('nph-x', ...)`. `typeParameter` is true when the detail is the type
     * parameter of the method, so the call gives it.
     */
    const wrappers = new Map();
    const findWrappers = (node) => {
      if (ts.isMethodDeclaration(node) && ts.isIdentifier(node.name) && node.body) {
        const parameters = node.parameters.map((parameter) => (ts.isIdentifier(parameter.name) ? parameter.name.text : ''));
        const generics = new Set((node.typeParameters ?? []).map((parameter) => parameter.name.text));
        const inner = (child) => {
          if (ts.isNewExpression(child) && ts.isIdentifier(child.expression) && child.expression.text === 'CustomEvent') {
            const [argument] = child.arguments ?? [];
            const index = argument && ts.isIdentifier(argument) ? parameters.indexOf(argument.text) : -1;
            if (index >= 0) {
              const [typeArgument] = child.typeArguments ?? [];
              const typeParameter =
                typeArgument !== undefined &&
                ts.isTypeReferenceNode(typeArgument) &&
                ts.isIdentifier(typeArgument.typeName) &&
                generics.has(typeArgument.typeName.text);
              wrappers.set(node.name.text, { index, typeParameter, typeArgument });
            }
          }
          ts.forEachChild(child, inner);
        };
        inner(node.body);
      }
      ts.forEachChild(node, findWrappers);
    };
    findWrappers(source);

    const resolveName = (argument, node) => {
      if (argument && ts.isStringLiteralLike(argument)) return argument.text;
      if (argument && ts.isIdentifier(argument) && strings.has(argument.text)) return strings.get(argument.text);
      throw new GenerateError(
        tag,
        `the event at ${where(node)} is not named by a string or a string constant of the file, so it has no output.`,
      );
    };
    const detailOf = (name, typeArgument, node) => {
      if (typeArgument === undefined) return null;
      if (!ts.isTypeReferenceNode(typeArgument) || !ts.isIdentifier(typeArgument.typeName) || typeArgument.typeArguments) {
        throw new GenerateError(tag, `the detail of "${name}" at ${where(node)} is not a named type the module exports.`);
      }
      return typeArgument.typeName.text;
    };
    const add = (name, detail, constant) => {
      if (!name.startsWith('nph-')) return;
      const known = events.get(name);
      if (known !== undefined && known.detail !== detail) {
        throw new GenerateError(tag, `"${name}" is fired with two details, ${known.detail} and ${detail}.`);
      }
      events.set(name, { name, detail, constant });
    };

    const visit = (node) => {
      if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'CustomEvent') {
        const [argument] = node.arguments ?? [];
        const forwarded = [...wrappers.values()].some((wrapper) => {
          const method = ts.findAncestor(node, ts.isMethodDeclaration);
          return method !== undefined && wrappers.get(method.name.text) === wrapper;
        });
        if (!forwarded) {
          const name = resolveName(argument, node);
          add(name, detailOf(name, (node.typeArguments ?? [])[0], node), ts.isIdentifier(argument) ? argument.text : null);
        }
      }
      if (
        ts.isCallExpression(node) &&
        ts.isPropertyAccessExpression(node.expression) &&
        node.expression.expression.kind === ts.SyntaxKind.ThisKeyword &&
        wrappers.has(node.expression.name.text)
      ) {
        const wrapper = wrappers.get(node.expression.name.text);
        const argument = (node.arguments ?? [])[wrapper.index];
        const name = resolveName(argument, node);
        const typeArgument = wrapper.typeParameter ? (node.typeArguments ?? [])[0] : wrapper.typeArgument;
        add(name, detailOf(name, typeArgument, node), ts.isIdentifier(argument) ? argument.text : null);
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
    return [...events.values()];
  }

  /**
   * Each event of the manifest must be one the source fires: the manifest writes the string, or the name of the
   * constant that holds it.
   */
  function checkManifestEvents(tag, declaration, events) {
    for (const entry of declaration.events ?? []) {
      /* The analyzer cannot name an event whose name is computed (`nph-image` re-dispatches `load` and `error`): it is native, so it has no output. */
      if (typeof entry.name !== 'string') continue;
      const found = events.some((event) => event.name === entry.name || event.constant === entry.name);
      const own = entry.name.startsWith('nph-') || /^NPH_[A-Z0-9_]+_EVENT$/.test(entry.name);
      if (own && !found) {
        throw new GenerateError(tag, `the manifest lists the event ${entry.name}, which the source does not fire.`);
      }
    }
  }

  /**
   * The tags of the element and of its superclasses that are elements of the library, nearest first. A subclass
   * (`nph-data-table` extends `nph-table`) fires the events of its parent, and the manifest lists them as inherited.
   */
  function superclassChain(manifest, tag) {
    const chain = [tag];
    let declaration = findDeclaration(manifest, tag);
    while (declaration.superclass !== undefined && declaration.superclass.module?.startsWith('dist/')) {
      const parent = declaration.superclass.module.match(/^dist\/([\w-]+)\/\1\.js$/)?.[1];
      if (parent === undefined) {
        throw new GenerateError(tag, `the superclass module ${declaration.superclass.module} is not the module of an element.`);
      }
      if (chain.includes(parent)) throw new GenerateError(tag, `the superclass chain has a cycle at ${parent}.`);
      chain.push(parent);
      declaration = findDeclaration(manifest, parent);
    }
    return chain;
  }

  /**
   * Reads one element: its declaration, its `nph-` events (each with the module its `detail` type is imported from) and, with
   * `native: true`, the native events it fires, `input` and `change` always. It fails, naming the element, on everything it cannot resolve.
   */
  function resolveElementParts(tag, { manifest, readSource, readDeclarations }, { native = false } = {}) {
    const declaration = findDeclaration(manifest, tag);
    if (declaration.name !== className(tag)) {
      throw new GenerateError(tag, `the class is ${declaration.name}, not ${className(tag)}.`);
    }
    const events = [];
    const nativeEvents = new Set(['input', 'change']);
    for (const owner of superclassChain(manifest, tag)) {
      if (native) for (const name of readNativeEvents(readSource(owner))) nativeEvents.add(name);
      for (const event of readEvents(owner, readSource(owner))) {
        const known = events.find((entry) => entry.name === event.name);
        if (known === undefined) events.push({ ...event, module: owner });
        else if (known.detail !== event.detail) {
          throw new GenerateError(tag, `"${event.name}" is fired with two details, ${known.detail} in ${known.module} and ${event.detail} in ${owner}.`);
        }
      }
    }
    checkManifestEvents(tag, declaration, events);
    const exported = new Map();
    const exportsOf = (module) => {
      if (!exported.has(module)) exported.set(module, exportedNames(readDeclarations(module)));
      return exported.get(module);
    };
    if (!exportsOf(tag).has(declaration.name)) {
      throw new GenerateError(tag, `@iatec/nephos/${tag} does not export ${declaration.name}.`);
    }
    /* The detail type is imported from the element that defines it: the one that fires the event, or the one its source imports it from. */
    for (const event of events) {
      if (event.detail === null) continue;
      const owner = event.module;
      event.module = importedElementTypes(readSource(owner)).get(event.detail) ?? owner;
      if (!exportsOf(event.module).has(event.detail)) {
        throw new GenerateError(tag, `@iatec/nephos/${event.module} does not export ${event.detail}.`);
      }
    }
    return { tag, declaration, events, native: [...nativeEvents].sort() };
  }

  /** The breakpoints of `tokens_breakpoint` in design.md, in px: the build values (DSA-150). */
  function readBreakpoints(designText) {
    const block = designText.match(/^tokens_breakpoint:\n((?:[ \t]+\S.*\n)+)/m);
    if (!block) {
      throw new GenerateError('breakpoints', 'design.md has no tokens_breakpoint block.');
    }
    const breakpoints = [...block[1].matchAll(/^[ \t]+([a-z]+):[ \t]*\{[ \t]*valor:[ \t]*(\d+),[ \t]*css:[ \t]*'--nph-breakpoint-\1'/gm)].map(
      (match) => ({ name: match[1], px: Number(match[2]) }),
    );
    if (breakpoints.length === 0 || breakpoints.length !== block[1].trim().split('\n').length) {
      throw new GenerateError('breakpoints', "a line of tokens_breakpoint in design.md is not `name: { valor: <px>, css: '--nph-breakpoint-<name>' }`.");
    }
    return breakpoints;
  }

  return { findDeclaration, readEvents, checkManifestEvents, superclassChain, resolveElementParts, readBreakpoints };
}
