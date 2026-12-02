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
- The three pages (`/dashboard`, `/orders`, `/settings`) are empty for now: DSA-156 to DSA-158 build them.
