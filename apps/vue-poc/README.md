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
- The frame is the block `nph-shell` (`core/layout/app-shell.vue`): `nph-sidebar` in the `menu` slot, the block `nph-top-bar` in the `top` slot
  with the breadcrumb, the organization, the notifications in an `nph-popover`, the block `nph-app-launcher` and the account menu, and the page
  in the content slot. The Shell owns the menu mode and the drawer of the phone; the frame keeps the mode it reports and calls `changeRoute`
  after each navigation. `nph-command` opens with Ctrl K or from the account menu. A page puts its `nph-footer-action-bar` in the `actions`
  slot of the Shell with a `Teleport` (`core/layout/shell-element.ts`).
- Every page starts with the block `nph-page-header`; a load error or an empty area is the block `nph-empty-and-loading-states`.
- `/dashboard`: indicators, revenue chart with the period tabs, and the activity history. Each read shows loading, error and empty states.
- `/orders`: the listing of the screen recipes: the block `nph-filter-bar` (the search applies while typing, the state and the first day wait
  for Apply, one chip per filter) and the block `nph-paginated-table` with sorting, selection, paging and its own load error. Creates and edits
  an order in a dialog opened with `useNphDialog()` (the content is a Vue component, the actions are in `<NphDialogFooter>`); moves the
  selected orders to the trash after an `nph-popconfirm`; tells each result in a toast. The in-memory data is `createInMemoryOrders`; a test
  gives its own `source`.
- `/finance`: the block `nph-dashboard-with-cards-and-charts`: one period for the page, four indicators whose sense the page declares, three
  charts (grouped columns, a donut and columns with the limit as the goal) and, in the table slot, the entries of the period in
  `nph-paginated-table` with `nph-filter-bar` in its toolbar, a bulk action and a menu per row. An entry is created and edited in the block
  `nph-edit-panel` (a toggle group, fields, switches and a text area); a deleted entry comes back from the Undo of its toast. The status of an
  entry is derived from whether it was paid and from its day. What the page shows is made by plain functions in `finance-view.ts` and
  `finance-form.ts`, the same in the three proof applications; the data is `createInMemoryFinance`, with a fixed today.
- `/settings`: the form of the screen recipes: one `nph-form-section` per subject, every control bound with `v-model`, `nph-switch` and the
  radios included, and the `nph-footer-action-bar` in the Shell. An error shows in `nph-field` once the field was touched or a save was tried.
  The brand and the color scheme are written to `data-nph-brand` and `data-nph-color-scheme` as they change. Nothing is persisted.
- Left out on purpose: the rich text editor, which the Angular application has.
