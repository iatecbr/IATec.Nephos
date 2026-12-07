# vue-poc
The proof application of `@iatec/nephos-vue` (P151). It is private: it is never published, and `npm publish --workspaces` skips it.
It proves the package with a real consumer. It is not a block, a layout or a template, and it decides nothing of design.
```bash
npm run start:vue-poc   # builds the library and the Vue package, then serves the application with Vite
npm run build:vue-poc   # the same builds, then the production build of the application
npm run test:vue        # the tests of the package
npm run test -w @iatec/nephos-vue-poc   # the type check of the application, templates included (vue-tsc)
```
The application imports `@iatec/nephos-vue` and `@iatec/nephos` from their built output, as an application that installed them would, so
`npm run build:lib` and `npm run build:vue` come first (the scripts above run them).
- `src/app/core/messages/messages.pt-BR.ts` is the only file with words of the interface; every other name in the code is English.
- `main.ts` installs `createNephos` after the router: the labels, the toast region and `navigate`, so a click on a link of `nph-sidebar`
  goes through Vue Router and the page does not reload. `app.vue` puts `<NphOverlayHost />` below the `RouterView`, where the dialogs render.
- The shell has `nph-sidebar` (the mobile mode when `useNphCompact()`) and the user menu.
- `/dashboard`: indicators, revenue chart with the period tabs, and the activity history. Each read shows loading, error and empty states.
- `/orders`: filters bound with `v-model`, sorting, selection and paging in `nph-data-table`; creates and edits an order in a dialog opened with
  `useNphDialog()` (the content is a Vue component, the actions are in `<NphDialogFooter>`); moves the selected orders to the trash after an
  `nph-popconfirm`; tells each result in a toast. The in-memory data is `createInMemoryOrders`; a test gives its own `source`.
- `/settings`: a form of three sections, every control bound with `v-model`, `nph-switch` and the radios included. An error shows in `nph-field`
  once the field was touched or a save was tried. The brand and the color scheme are written to `data-nph-brand` and `data-nph-color-scheme` as
  they change. Nothing is persisted.
- Left out on purpose: the command palette, the breadcrumb and the rich text editor, which the Angular application has.
