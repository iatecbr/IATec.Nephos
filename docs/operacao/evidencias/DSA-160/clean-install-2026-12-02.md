# DSA-160 — the tarballs installed in a clean application, 2026-12-02

Recorded by Kiro, the agent Helielton operates. Branch `docs/dsa-160-guia-angular-publicacao`, started from `0747a103`. Node 24.16.0, Angular 22.3.0, Chromium through Playwright.
Local run, before the pull request: it proves the tarballs that the pipeline packs. The publication to the feed happens when the tag pipeline runs, after the merge,
and is not claimed here.

## What was installed

The two tarballs are packed with the commands of the Build job, after `npm run build:lib` and `npm run build:angular`:

```bash
npm pack -w @iatec/nephos --pack-destination <folder>
npm pack ./packages/angular/dist/nephos-angular --pack-destination <folder>
```

The application is `ng new clean-app --routing --style=css --ssr=false --zoneless --defaults`, run outside the repository (`/tmp`), so nothing resolves through the
workspaces. Its dependencies are the two tarballs, `lit`, `@angular/cdk` and the two Font Awesome Pro packages. The Font Awesome packages are packed from the
`node_modules` of the repository, because this machine has no token; they are the peers that a consumer installs from `npm.fontawesome.com`.

`npm ls` shows the two packages and the peers with no invalid or missing peer, and `npm install` printed no peer warning:

```text
├── @angular/cdk@22.3.2
├─┬ @iatec/nephos-angular@5.0.0-rc.4
│ ├── @angular/cdk@22.3.2 deduped
│ └── @iatec/nephos@5.0.0-rc.4 deduped
├─┬ @iatec/nephos@5.0.0-rc.4
│ └── lit@3.3.3 deduped
└── lit@3.3.3
```

## What the application is

The six files in [`clean-install-app/`](clean-install-app) are the only source the application adds to what `ng new` writes. They are the snippets of the
guide (`docs/consuming.md`, Angular): `provideNephos` with `withLabels`, `withDialogDefaults`, `withToasts` and `withRouterIntegration`; `nph-button` and
`nph-togglebutton` with a typed output; a Signal Forms field with `nph-field` and `nph-input`; a dialog opened by `NphDialogController` with a footer; a toast; and
an `nph-navigation-menu` with a lazy route. The `angular.json` has the two token stylesheets and `allowedCommonJsDependencies`, as the guide says.

`npx ng build --configuration production` exits 0 with `strict: true` in `tsconfig.json` and `strictTemplates: true` in `angularCompilerOptions`, both added to
what `ng new` writes, and with no warning about CommonJS. The one warning is the initial budget of 500 kB that `ng new` writes (673 kB with the Font Awesome icons
that `nph-icon` bundles): it is the default of the generator, not a limit of the package.

## The check in the browser

```bash
node docs/operacao/evidencias/DSA-160/clean-install-check.mjs <repository root> <clean-app>/dist/clean-app/browser
```

```text
PASS  component: nph-button, nph-input, nph-field, nph-togglebutton and nph-navigation-menu are registered  (true,true,true,true,true)
PASS  component: the input `text` reached the element  (Save)
PASS  component: the typed output (nphChange) reached the signal
PASS  entry points: the editor and the chart are not registered  (false,false)
PASS  form: [formField] on nph-input writes the model while typing
PASS  form: nph-field shows the message of the field after touch  (Enter an e-mail)
PASS  dialog: NphDialogController opens nph-dialog with the component and the data
PASS  dialog: the footer action closes it with the data and the role  (close:Ada)
PASS  dialog: the element leaves the page after the exit
PASS  toast: NphToastController shows the notification in the region  ({"description":"User saved","severity":"success","inRegion":true})
PASS  menu: nph-navigation-menu draws links  (2 link(s))
PASS  menu: a click navigates through the Router with no page reload  (http://127.0.0.1:44745/about same-document)
PASS  app: no error in the console and no uncaught exception

13/13 checks passed
```

The menu check puts a marker on `window` before the click and reads it after the route changed: the document is the same, so the Router navigated and the page did not reload.
The entry-point check shows that a route that does not use the editor or the chart does not register them.

## The version script and the publish step

- **`npm run version:rc` in a throwaway worktree** (`git worktree add --detach`): from `5.0.0-rc.4` to `5.0.0-rc.5`, then again to `rc.6`. Each run changed
  `packages/web-components/package.json`, `packages/angular/package.json` (the version and the exact peer on `@iatec/nephos`) and the three values of
  `package-lock.json`; `npm run version:check` exited 0 after each run, and `npm ls --package-lock-only` showed `@iatec/nephos-angular@5.0.0-rc.5` with
  `@iatec/nephos@5.0.0-rc.5` deduped. The first attempt, with the default workspace update of `npm version`, failed with
  `404 ... '@iatec/nephos@5.0.0-rc.4' could not be found`: the exact peer still named the old version. That is why the script runs with
  `--workspaces-update=false` (P146, amendment of 02/12/2026).
- **The resolve step of Publish**, extracted from `azure-pipelines.yml`, with the Azure macros replaced and `npm view` replaced by a stub, over the two real tarballs:
  it printed both tarball names, `Version 5.0.0-rc.4 -> dist-tag rc` and the three variables. With a stub that finds the version in the feed it failed with
  `@iatec/nephos@5.0.0-rc.4 already exists in the feed`; with one tarball, with two tarballs of the same package and with a peer at `5.0.0-rc.3` it failed with the
  three messages that name each case. It exited 1 in every failing case, and nothing was published.

## Not proved here

- The tag pipeline: the Build, Test and Publish stages run only on Azure DevOps. Their first run on this head is the gate of the pull request.
- The publication to the feed, and what `npm view @iatec/nephos-angular dist-tags` shows after it (`docs/release.md` says what is expected).
