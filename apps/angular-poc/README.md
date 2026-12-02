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
- The shell has `nph-sidebar` (the mobile mode when `NphPlatform.compact()`), `nph-breadcrumb` from the `title` of the routes, `nph-command` and the user menu.
- The three pages are built: `/dashboard` (DSA-156), `/orders` (DSA-157) and `/settings` (DSA-158).
- `/orders` lists orders with filters, sorting, selection and paging, creates and edits an order in a dialog opened by `NphDialogController` with a Signal Forms form, moves the selected orders to the trash after an `nph-popconfirm`, and tells each result in a toast. The in-memory data is `ORDERS_SOURCE`; a test gives its own.
- `/settings` is a form of three sections in Signal Forms. An error shows in `nph-field` once the field was touched or a save was tried: that is a choice of this application (`shared/forms/field-message.ts`), not a rule of the library. `nph-switch` is not a form control (a choice that goes with a submission is `nph-checkbox`), so the page reads and writes its value by hand. The brand and the color scheme are written to `data-nph-brand` and `data-nph-color-scheme` as they change, and the saved theme comes back when the page closes. Nothing is persisted.
