# react-poc

The proof application of `@iatec/nephos-react` (P147). It is private: it is never published, and `npm publish --workspaces` skips it.
It proves the package with a real consumer. It is not a block, a layout or a template, and it decides nothing of design.

```bash
npm run start:react-poc   # builds the library and the React package, then serves the application with Vite
npm run build:react-poc   # the same builds, then the production build of the application
npm run test:react        # the tests of the package
npm run test -w @iatec/nephos-react-poc   # the type check of the application
```

The application imports `@iatec/nephos-react` and `@iatec/nephos` from their built output, as an application that installed them would, so
`npm run build:lib` and `npm run build:react` come first (the scripts above run them).

- `src/app/core/messages/messages.pt-BR.ts` is the only file with words of the interface; every other name in the code is English.
- `app.tsx` puts `<NphProvider>` above `RouterProvider`: the labels, the toast region and `navigate`, so a click on a link of `nph-sidebar`
  goes through React Router and the page does not reload.
- The shell has `nph-sidebar` (the mobile mode when `useNphCompact()`) and the user menu.
- `/dashboard`: indicators, revenue chart with the period tabs, and the activity history. Each read shows loading, error and empty states.
- `/orders`: filters, sorting, selection and paging in `nph-data-table`; creates and edits an order in a dialog opened with `useNphDialog()`
  (the content is a React component, the actions are in `<NphDialogFooter>`); moves the selected orders to the trash after an
  `nph-popconfirm`; tells each result in a toast. The in-memory data is `createInMemoryOrders`; a test gives its own `source`.
- `/settings`: a form of three sections. A control is bound with `value` or `checked` and `onInput` or `onChange`, which the wrappers bind
  because React 19 does not on a custom element. An error shows in `nph-field` once the field was touched or a save was tried. `nph-switch` is
  not a form control, so the page reads and writes it by hand. The brand and the color scheme are written to `data-nph-brand` and
  `data-nph-color-scheme` as they change. Nothing is persisted.
- Left out on purpose: the command palette, the breadcrumb and the rich text editor, which the Angular application has.
