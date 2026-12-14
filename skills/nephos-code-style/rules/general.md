# General rules (TypeScript and JavaScript)
These rules hold in Angular, React and Vue. The rule file of the framework adds to them and, where it differs, wins: it follows the style guide of its framework.
## Formatting
Oxfmt owns it; the values are in `.oxfmtrc.json`. 2 spaces, single quotes in JS and TS (double quotes in JSX attributes and in HTML), semicolons, trailing commas everywhere, arrow parameters always in parentheses, width 100, LF line endings. The width is the default of Oxfmt (100); Prettier's default is 80.
## Names
- Variables, functions and members: `camelCase`. Types, interfaces, classes and components: `PascalCase`. `UPPER_SNAKE_CASE` only for a module-level constant whose value never changes (`MAX_FILE_SIZE_BYTES`).
- A name says what the thing is or does, in full words: `selectedOrder`, not `sel` or `data2`. A unit goes in the name (`timeoutMs`, `maxFileSizeBytes`).
- A boolean starts with `is`, `has`, `can` or `should`: `isOpen`, `hasError`, `canSave`. Never a negative (`isNotReady`).
- A function starts with a verb: `loadOrders`, `formatPrice`. A function that returns a boolean starts like a boolean.
- An event handler is named by the framework's rule (see the rule file). In React, a prop that receives a handler starts with `on` (`onSave`). In Angular and Vue, an output or an emitted event is named for what happened (`saved`), without `on`.
- File names follow the framework, strictly. See the rule file.
## Folders and exports
- Group by feature: everything that changes together lives together, `features/<feature>/`. Never by type (`components/`, `services/`, `hooks/` at the top). Code used by two or more features goes in `shared/`; the shell, routing and providers go in `core/`.
- Keep the unit tests next to the code they test.
- Named exports only. A default export makes the name of the import free, and the same thing then has several names. The linter allows it only in `*.config.*` files.
- No barrel (an `index.ts` that re-exports). Oxlint blocks `export *`; it does not see `export { a } from './a'`, so that form is by review. It defeats tree shaking and hides circular imports. Import from the file that holds the thing. This matches the Nephos packages, which have one entry point per element and no barrel.
- No circular import.
## Imports
Oxfmt sorts them in this order, with one blank line between groups: the Nephos tokens (`@iatec/nephos/tokens.css`), Node built-ins, packages, `@iatec/*` packages, project aliases, relative files (parent, sibling, index), styles. A type import uses `import type`.
```ts
import '@iatec/nephos/tokens.css';

import { useState } from 'react';

import { NphButton } from '@iatec/nephos-react/nph-button';

import { formatPrice } from '../shared/format-price';
import type { Order } from './order';
```
Angular loads the tokens in `angular.json`, not with an import, so there the first group is the packages. A project that uses path aliases (`@app/*`) lists them in `internalPattern` (see the setup in `SKILL.md`).
Import only the entry point of each Nephos element you use (`@iatec/nephos-react/nph-button`). Never import the whole package.
## Functions and flow
- A function does one thing, and its name says it. Up to 50 lines, and a file up to 300 (the linter counts without blank lines and comments). In a React `.tsx` file a function may have up to 100, because the JSX counts. When you cross the limit, extract a function with a name, not a comment.
- Nesting depth up to 3 blocks. Aim for 2: a third level is the signal to extract or to return early.
- Early return. Treat the exit cases first and keep the main path unindented. No `else` after a `return`.
```ts
// Good
function getDiscount(order: Order): number {
  if (!order.customer) {
    return 0;
  }
  if (order.total < MIN_TOTAL_FOR_DISCOUNT) {
    return 0;
  }
  return order.total * DISCOUNT_RATE;
}
```
- No nested ternary. One ternary is fine for a value; anything more is an `if` or a lookup object.
- No magic number or string. Give it a `const` with a name that says what it means. `-1`, `0` and `1` are fine as they are. A constant used in one file stays in that file, above the code that uses it. No tool checks this one: the linter has no rule for it, so it is by review.
- `const` by default; `let` only when the value is reassigned; never `var`.
- `===` always. To test for `null` or `undefined`, write `value === null || value === undefined`, not `value == null`.
- Prefer `for...of` when the loop has an effect (a call, a mutation) or needs `break`/`return`. Prefer `map`, `filter` and `reduce` to compute a new value. `forEach` is not used.
- Do not mutate a parameter. Return a new value.
- Do not leave dead code, unused imports or commented-out code.
## Async
- `async`/`await`, with `try`/`catch` where the error is handled. No `.then()` chain.
- Every promise is awaited or returned. A promise that is deliberately not awaited is marked with `void`, with a comment that says why.
- No `await` inside a loop for calls that do not depend on each other: collect them and `await Promise.all(...)`. When the order matters, keep the `await` in the loop with `// oxlint-disable-next-line no-await-in-loop` and a comment that says why the calls must be in order.
- An `async` function that has no `await` is not `async`. If an API forces a function to return a promise (a callback type, a mock), return `Promise.resolve(value)` from a normal function. In a test file the rule is off.
- An async function given where a callback that returns nothing is expected (`addEventListener`, a library callback) is rejected by `no-misused-promises`. Call it inside a normal function: `() => { void handleSave(); }`. The function must catch its own errors, or the error is lost. In React, an async function given to a JSX attribute (`onClick={handleSave}`) is allowed, and it must catch its own errors too.
## Types
- `strict` is on, with the flags of `tsconfig.base.json`. Never turn one off to make a build pass.
- No `any`. Use `unknown` and narrow it with a check. The `no-unsafe-*` rules (use of a value typed `any`) are warnings: they do not fail the run, but you add no new one, and you fix the ones in the lines you change. No `!` (non-null assertion): handle the `null` case. A cast with `as` that narrows a type (`event.target as HTMLInputElement`) is also a warning (`no-unsafe-type-assertion`): prefer a guard (`event.target instanceof HTMLInputElement`), and when a cast is the only way, add a comment with the reason.
- Type the boundary of a function (parameters and return) and let the compiler infer the inside.
- Data from outside the program (an HTTP response, storage, a URL, a form) is `unknown` until it is checked at the boundary where it enters. Never cast it into a domain type. The project chooses the way to check (a schema library or a hand-written type guard). A guard narrows with `typeof` and `in`, with no `as`: see `orders.api.ts` in the example of the framework.
## Errors
- Never an empty `catch`. Handle the error, or add context and throw it again (`throw new Error('Could not save the order', { cause: error })`). In `catch`, the error is `unknown`.
- Only an `Error` is thrown.
- Show the person a message they can act on, never the raw error. Report the technical error to the logging of the application. In React, the `onError` of `NphProvider` receives what fails inside a Nephos service.
- `console.log` is not left in the code. `console.warn` and `console.error` are allowed.
## Comments
- English, always.
- A comment says why (a constraint, a workaround, a decision), never what the next line does. If a comment explains what, rename or extract instead.
- No commented-out code; Git keeps the history.
## Performance habits
- Load on demand what is not on the first screen: routes, and a heavy dialog or editor. The loading mechanism of each framework is in its rule file.
- Import by element, as above, so the bundler keeps only what is used.
- A repeated item has a stable key from the data (`id`), never the index.
- A long list is virtualized or paginated, not rendered whole.
- No work in the render path that can be done once: derive a value with the framework's derived state (`computed`, `useMemo` when measured, `computed` in Vue), not by recomputing in the template.
- Do not create a new object or function on each render only to pass it to a child, when the child reacts to every change of it.
- Measure before an optimization that makes the code harder to read.
