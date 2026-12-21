# angular-poc

The proof application of `@iatec/nephos-angular` (P146, DSA-155). It is private: it is never published, and `npm publish --workspaces` skips it.
It proves the package with a real consumer and measures its weight. It is not a block, a layout or a template, and it decides nothing of design.

```bash
npm run start:poc   # builds the library and the Angular package, then serves the application
npm run build:poc   # the same builds, then the production build of the application
npm run test:angular  # the tests of the package and of the application
```

The application imports the package from its output folder (`packages/angular/dist/nephos-angular`) through the `paths` of `tsconfig.json`, as an
application that installed it would, so a build of the package comes first.

- `src/app/core/messages/messages.pt-BR.ts` is the only file with words of the interface; every other name in the code is English.
- The frame is the block `nph-shell` (`core/layout/app-shell.ts`): `nph-sidebar` in the `menu` slot, the block `nph-top-bar` in the `top` slot
  with the breadcrumb (from the `title` of the routes), the organization, the notifications in an `nph-popover`, the block `nph-app-launcher` and
  the account menu, and the page in the content slot. The Shell owns the menu mode and the drawer of the phone; the frame keeps the mode it
  reports and calls `changeRoute` after each navigation. `nph-command` opens with Ctrl K or from the account menu. A page puts its
  `nph-footer-action-bar` in an `<ng-template>` and gives it to `ShellActions` (`core/layout/shell-actions.ts`); the Shell draws it as a direct
  child, in the `actions` slot, and outside the frame, as in a test, the page draws it itself.
- Every page starts with the block `nph-page-header`; a load error or an empty area is the block `nph-empty-and-loading-states`.
- The four pages are built: `/dashboard` (DSA-156), `/orders` (DSA-157), `/settings` (DSA-158) and `/finance`.
- `/orders` is the listing of the screen recipes: the block `nph-filter-bar` (the search applies while typing, the state and the first day wait for Apply, one chip per filter) and the block `nph-paginated-table` with sorting, selection, paging and its own load error. It creates and edits an order in a dialog opened by `NphDialogController` with a Signal Forms form, moves the selected orders to the trash after an `nph-popconfirm`, and tells each result in a toast. The in-memory data is `ORDERS_SOURCE`; a test gives its own.
- `/finance` is the block `nph-dashboard-with-cards-and-charts`: one period for the page, four indicators, three charts and, in the table slot, the entries of the period in `nph-paginated-table` with `nph-filter-bar` in its toolbar, a bulk action and a menu per row. An entry is created and edited in the block `nph-edit-panel` (a toggle group, fields, switches and a text area); a deleted entry comes back from the Undo of its toast. What the page shows is made by plain functions in `finance-view.ts` and `finance-form.ts`, the same in the three proof applications; the data is `FINANCE_SOURCE` (`createInMemoryFinance`, with a fixed today), and a test gives its own.
- `/settings` is the form of the screen recipes: one `nph-form-section` per subject in Signal Forms and the `nph-footer-action-bar` in the Shell. An error shows in `nph-field` once the field was touched or a save was tried: that is a choice of this application (`shared/forms/field-message.ts`), not a rule of the library. `nph-switch` is not a form control (a choice that goes with a submission is `nph-checkbox`), so the page reads and writes its value by hand. The brand and the color scheme are written to `data-nph-brand` and `data-nph-color-scheme` as they change, and the saved theme comes back when the page closes. The presentation is edited with `nph-rich-text-editor`, loaded on demand. Nothing is persisted.
- The initial budget of the production build is 1.3 MB (it was 1.1 MB): the blocks of the frame are in the first screen.
