# React
Source: react.dev. React has no official rule for file names or folders, so the choices below are this skill's, taken from the conventions the React documentation uses in its examples. Where this file and [general.md](general.md) differ, this file wins.
Config: `config/react/` (adds the `react` and `jsx-a11y` plugins and the rules of hooks).
## Files and names
- A component file is `PascalCase.tsx` and holds one component with the same name: `OrdersTable.tsx` exports `OrdersTable`. A hook is `useOrders.ts`, exporting `useOrders`. Any other module is `camelCase.ts` (`orders.api.ts`, `formatPrice.ts`). A test is next to the code: `OrdersTable.test.tsx`. `filename-case` accepts PascalCase or camelCase for every file, so which one a file uses (PascalCase for a component, camelCase for the rest) is by review.
- A component is a function. Props are typed with an `interface` named `<Component>Props`, defined above it.
- A component name is `PascalCase`; a hook starts with `use`.
- Never define a component inside another component. Move it out.
## Folders
Group by feature. The legacy React FAQ lists grouping by feature as one of two common approaches (the other is by type); this skill chooses the first.
```
src/
  main.tsx
  core/            shell, router, providers (NphProvider)
  shared/          used by two or more features
  features/
    orders/
      OrdersPage.tsx
      OrdersTable.tsx
      OrdersTable.test.tsx
      useOrders.ts
      orders.api.ts
```
A complete small feature that passes the configuration is in [examples/react.md](../examples/react.md). The proof app `apps/react-poc` of the Nephos repository is not a model for this style: it uses `kebab-case` file names, default exports and longer lines.
## Components
- Props are destructured in the signature. No `React.FC`.
- Derive a value during render. Do not copy a prop into state, and do not use an effect to compute something that can be computed (`useEffect` is for synchronizing with something outside React).
- State is as local as possible. Lift it only as far as it is shared.
- A `key` comes from the data (`id`), never from the index.
- An effect that runs again when a counter changes (a retry) lists the counter as a dependency. The rule `react/exhaustive-effect-dependencies` would call it extra, so it is off in the configuration; `react/exhaustive-deps` stays on.
- An element with no children is self-closing (`<Icon />`), and a fragment is not used around a single child.
- Boolean props are written as the bare name (`<NphButton loading>`); a `button` always has a `type`.
## Handlers and names
- The function inside the component is `handle<Event or Action>`: `handleSave`, `handleToggle`. No tool checks the handler names; they are by review.
- A prop that receives a handler is `on<Event>`: `onSave`. A Nephos event prop is `onNphTabChange` (see `nephos-react`).
- `useState` is named as a pair: `const [isOpen, setIsOpen] = useState(false)`. Enforced by `hook-use-state`.
- A boolean has its prefix.
## Performance
- Do not add `memo`, `useMemo` or `useCallback` by default. Add one only after measuring a problem, with a comment that says what it fixed. If the project turns on React Compiler, do not write them by hand.
- Load a route or a heavy dialog with `lazy` and `Suspense`. `lazy` needs a default export, so map the named export instead of adding a default one: `lazy(async () => ({ default: (await import('./OrdersPage')).OrdersPage }))`.
- A context value is created once (`useMemo` or a stable reference); a new object on each render re-renders every consumer. Enforced by `jsx-no-constructed-context-values`.
- A long list is virtualized or paginated.
- A function may be up to 100 lines in a `.tsx` file (the JSX counts); in a `.ts` file, 50.
## Accessibility
The `jsx-a11y` plugin is on. Nephos elements carry their own keyboard, focus and ARIA behavior; do not re-implement it in the application.
