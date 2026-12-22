# Release of `@iatec/nephos`, `@iatec/nephos-angular`, `@iatec/nephos-react` and `@iatec/nephos-vue`

This note has no translations: it is an internal instruction for those who
maintain the repository, not usage documentation. See [`i18n.md`](i18n.md).

It describes how a release candidate such as `5.0.0-rc.1`, and the stable version
`5.0.0` (P156), reach the Azure Artifacts feed, and how the static Storybook is built for a release. Two packages
are published together, in lockstep (P144 item 7, P146, P153): `@iatec/nephos`,
`@iatec/nephos-angular`, `@iatec/nephos-react` and `@iatec/nephos-vue`. They have the
same version, and the peer dependency of each framework package on `@iatec/nephos` is
that exact version. There are
two pipelines, and they are not tied to each other:

| Pipeline | Definition | What it produces |
|---|---|---|
| `iatecbr.IATec.Nephos` (release candidate) | [`../azure-pipelines.yml`](../azure-pipelines.yml) | Builds, tests and publishes the four packages to the feed; the pipeline artifact `npm-package`, with the four tarballs |
| `iatecbr.IATec.Nephos.Storybook` | [`../azure-pipelines.storybook.yml`](../azure-pipelines.storybook.yml) | Builds the static Storybook; the Build artifact `files` that a release consumes |

## What the release candidate pipeline does

The structure follows the reference pipeline of `IATec.Nephos.Blocks.Angular`
(`projects/iatec/nephos-layout/azure-pipelines.yml`), without its code review
and SonarQube stages. It runs on the self-hosted pool `IATec-Builds-Agents-Linux`.

1. **Build**: installs dependencies, checks the generated tokens are committed
   and runs `build:lib`, `test:package` and `pack:check`. Then it checks the Angular
   package: `generate:check` (the committed directives equal what the generator writes),
   `build:angular` and `pack:check` on its output folder. The version guard runs
   `npm run version:check` (the four packages at the same version, the peers exact) and, on a tag
   build, asserts that the tag is `v<package.json version>`, read from
   `packages/web-components/package.json`. Before it, the React and Vue packages are checked as
   the Angular one is: `generate:check`, `build:react` or `build:vue`, and `pack:check` (publint and attw).
   It ends with `npm pack -w @iatec/nephos`, `npm pack ./packages/angular/dist/nephos-angular`,
   `npm pack -w @iatec/nephos-react` and `npm pack -w @iatec/nephos-vue`, and publishes the four tarballs as the
   pipeline artifact `npm-package`; it fails if there are not exactly four. The Angular package is
   packed from the output folder of `ng-packagr`, never from `packages/angular`; React and Vue are
   packed from their own folders (`files` is `dist`; their `prepack` copies the LICENSE). The proof
   applications are never packed. It does
   not build Storybook (see [The Storybook pipeline](#the-storybook-pipeline)).
2. **Test** (in parallel with Build): typecheck, `test:naming`,
   `test:operacao`, `test:i18n`, `test:spelling`, `version:check` and the browser tests (Playwright
   Chromium), and `test:angular`, which builds and tests the Angular package in the same job.
3. **Publish** (tag builds, or a manual run with `publish: true`; never on a
   pull request): a plain job, with no Azure DevOps environment and no
   approval step, so pushing a `v5.*` tag is the release decision. Its
   credentials come from the variable group `nuget-credentials`, like the other
   stages. It publishes the **tarballs validated in Build** with
   `npm publish --ignore-scripts` (Build already ran `test:package` and
   `pack:check`, and the Publish job has no `dist/` for the `prepublishOnly`
   hook). It resolves the four tarballs by name, and refuses a set whose versions
   differ or whose framework peer is not the version of `@iatec/nephos`. The dist-tag comes
   from the version: `-rc.N`
   goes to `rc`, a stable version goes to `latest`, any other prerelease is
   refused. It fails before publishing anything if either version already exists in the
   feed. It publishes `@iatec/nephos` first, then `@iatec/nephos-angular`, `@iatec/nephos-react` and
   `@iatec/nephos-vue`, with the same dist-tag.

The release candidate pipeline depends on the package configuration from PR #89
(`feat/npm-package-rc1`): `name`, `version`, `build:lib`, `test:package`,
`pack:check`, `prepublishOnly` and `publishConfig`.

Pull requests to `v/5.0.0` run Build and Test only. A manual run publishes only
from a `v5.*` tag or from `v/5.0.0`.

Publish depends on Build and Test succeeding. Storybook is not part of that
chain: since the annotation of 16/11/2026 in P19, a broken Storybook no longer
fails Build, so a tag can publish a version to the feed while the Storybook
pipeline fails. Both pipelines start on a `v5.*` tag: check the run of the
Storybook pipeline for the same tag too. Only the Storybook pipeline also
starts on a push to `v/5.0.0`.

## The Storybook pipeline

[`../azure-pipelines.storybook.yml`](../azure-pipelines.storybook.yml) builds
the static Storybook with `npm run build-storybook` and publishes the folder
`storybook-static/` as the **Build artifact `files`** (`PublishBuildArtifacts@1`,
type Container). This is the pattern of the org releases, for example the
pipeline `PrimeNg.Apollo.Versions`, whose release takes the artifact `files`
from a Build artifact. It is a private CI artifact (P19); the pipeline hosts
nothing and does not create or change a release.

- **Triggers.** Every push to `v/5.0.0` (each merge), a `v5.*` tag and a manual
  run publish `files`. The branch trigger uses `batch: true`: merges that
  arrive while a run is in progress are gathered into one run of the latest
  commit, so two quick merges do not start parallel runs. A pull request to
  `v/5.0.0` only builds, as a check, and does not publish the artifact, so a
  broken Storybook is still caught on the PR. A run that fails publishes
  nothing. A merge and a tag on the same commit start two runs, each with its
  own `files`.
- **Steps.** The install steps repeat the Build job of the release candidate
  pipeline (Node, `.npmrc` from `.npmrc.pipeline`, `replacetokens`, `npm ci`
  with the Font Awesome Pro token, `.npmrc` removed at the end). Storybook needs
  only `npm ci`: it reads the generated tokens committed in the repository and
  nothing from `dist/`, so there is no token or library build in this pipeline.
- **What a release consumes.** Add the pipeline as a Build artifact of the
  release; its content is the site, with `index.html` at the root of `files`:
  `$(System.DefaultWorkingDirectory)/<artifact alias>/files`.
- **Which run a release takes.** After a merge into `v/5.0.0`, the push run lists `files`
  (`az pipelines runs artifact list --run-id <id>`). Check the version setting
  of the artifact in the classic release (for example "Latest" or "Latest from
  the specific branch"): it decides which run the release takes, and it lives
  in the release definition, not in this file.
- **Without a merge or a tag.** Use **Run pipeline** on `v/5.0.0` (or on a tag)
  and take the artifact `files` of the run. To read it outside a release: in Azure
  DevOps, open the run, then **Summary**, then the published artifacts, or
  `az pipelines runs artifact download --run-id <id> --artifact-name files
  --path <folder>`. The folder is a static site: serve it with a static file
  server.

Keep it internal. Public publishing stays out of scope (P19), and the static
build carries Font Awesome Pro artwork (the icon gallery of `nph-icon`), so
hosting it where people outside IATec can reach it is a license decision for
Indiane (`PO-001`), not a hosting choice.

## The `.npmrc` handling

`.npmrc` stays forbidden in the repository (`AGENTS.md`, `.gitignore`). The
file `.npmrc.pipeline` at the root is **not** a credential file: it is a
template with placeholders only, in the form `#{NAME}#`, and no real value may
ever be written to it. On the agent, each job copies it to `.npmrc`, the
`replacetokens` task fills the placeholders from pipeline variables, and the
last step of the job deletes `.npmrc`. This is the same mechanism as the
reference pipeline.

| Placeholder | Source |
|---|---|
| `NPM_IATEC_HOST_COMMUNITY`, `NPM_Username`, `Base64_Password`, `NPM_email` | Variable group `nuget-credentials` (the same variables the reference pipeline uses) |
| `FONTAWESOME_NPM_AUTH_TOKEN` | Secret variable in the variable group `nuget-credentials` (a secret variable on the pipeline also works) |

`NPM_IATEC_HOST_COMMUNITY` is the feed host and path without scheme, for
example `sda-iatec.pkgs.visualstudio.com/_packaging/IATec.Community`, so that
`https://<value>/npm/registry/` is the registry URL that `publishConfig` in
`packages/web-components/package.json` also names.

## Prerequisites owned by people (Azure DevOps and GitHub)

These are set once, outside the repository. Nothing here can be done by the
pipeline file.

1. **Create the pipelines** in the Azure DevOps organization `sda-iatec`:
   Pipelines, New pipeline, GitHub, repository `iatecbr/IATec.Nephos`, existing
   YAML file `/azure-pipelines.yml` (release candidate, `iatecbr.IATec.Nephos`)
   and `/azure-pipelines.storybook.yml` (Storybook,
   `iatecbr.IATec.Nephos.Storybook`). This needs a GitHub service connection
   (Azure Pipelines GitHub app) with access to the repository. On each
   pipeline, keep "Make secrets available to builds of forks" disabled, because
   pull requests run a build. The first run of a new pipeline can ask for
   authorization of the agent pool and of the variable group.
2. **Pool.** Both pipelines must be authorized to use the agent pool
   `IATec-Builds-Agents-Linux`. The agents need outbound access to
   `npm.fontawesome.com` and to the feed. Test runs
   `npx playwright install chromium`, which downloads only the browser, without
   `--with-deps`: the agents have no passwordless sudo. The system libraries
   Chromium needs must already be installed on the agent (once, as root:
   `npx playwright install-deps chromium`).
3. **Extension** "Replace Tokens" (task `replacetokens@6`) installed in the
   organization, as in the reference pipeline.
4. **Variable group** `nuget-credentials` (Pipelines, Library) available to
   both pipelines and holding `NPM_IATEC_HOST_COMMUNITY`, `NPM_Username`,
   `Base64_Password` and `NPM_email`.
5. **Secret variable** `FONTAWESOME_NPM_AUTH_TOKEN` in the same variable group,
   marked secret (a secret variable on the pipeline, Pipeline, Edit,
   Variables, also works). The value is the Font Awesome Pro npm token
   (P19, item 6). It never enters the repository. Without it `npm ci` fails
   with 401 in every stage and in the Storybook pipeline.
6. **Feed permission.** On the org-scoped feed `IATec.Community`, give
   `Project Collection Build Service (sda-iatec)` (and the project build
   service of the project that owns the pipeline) the role **Contributor**,
   which includes Feed Publisher. Without it `npm publish` fails with 403.

## Releasing a new rc

Azure Artifacts versions are **immutable**: a published version can never be
replaced, so every attempt needs a new `rc.N`.

1. Open a PR to `v/5.0.0` that bumps the version of the four packages to
   `5.0.0-rc.N`. From the root, `npm run version:rc` moves `rc.N` to the next
   number in `packages/web-components/package.json`, then
   `scripts/version-lockstep.mjs` gives `packages/angular`, `packages/react` and `packages/vue` the same
   version and the same exact peer on `@iatec/nephos`, and writes the values in
   `package-lock.json`, with no Git tag (lockstep). `npm run version:check` says whether
   they agree. The private packages are not published and do not take part. Copilot reviews it and Elvys or Helielton
   merges it.
2. After the merge, tag the **merge commit** and push the tag:

   ```bash
   git fetch origin
   git tag v5.0.0-rc.N <merge-commit-sha>
   git push origin v5.0.0-rc.N
   ```

3. The pipeline starts on the tag. Build and Test run, and Publish follows
   without an approval step when both pass.
4. Check the two versions in the feed (`npm view @iatec/nephos@5.0.0-rc.N --registry
   <feed>` and the same for the three framework packages, with a feed token) and install them in a scratch
   project.

The feed has `latest` on `5.0.0-rc.1`: the registry gives `latest` to the first
version ever published of a package, whatever `--tag` says (the pipeline ran
`npm publish --tag rc`). Later release candidates go only to `rc`, so
`latest` stays on `rc.1` until a stable version is published. Install a
candidate with its exact version or with `@rc`, never without a tag. The first publication of
each framework package (`@iatec/nephos-angular`, `@iatec/nephos-react`, `@iatec/nephos-vue`) is expected to take `latest` the same way (P75, annotation of 07/11/2026); check
`npm view <package> dist-tags` after it and record the result here.

Read on 2026-12-11 (DSA-198): the three framework packages were first published at `5.0.0-rc.6`, and took
`latest` there. `@iatec/nephos` has `latest` on `5.0.0-rc.1`, and `@iatec/nephos-angular`, `@iatec/nephos-react` and
`@iatec/nephos-vue` on `5.0.0-rc.6`; the four have `rc` on `5.0.0-rc.7`.

## Releasing the stable version
The stable version `5.0.0` follows the same steps as a release candidate, with three differences (P156):
1. The pull request sets the version of `packages/web-components/package.json` with
   `npm version 5.0.0 -w @iatec/nephos --no-git-tag-version --workspaces-update=false`, then runs
   `node scripts/version-lockstep.mjs`, and sets `publishConfig.tag` to `latest` in the four packages.
   `npm run test:package` and the tests of the Angular package fail when the tag does not match the version:
   `rc` for `x.y.z-rc.N`, `latest` for `x.y.z`.
2. The tag is `v5.0.0`, on the merge commit of that pull request.
3. Publish gives the four packages the dist-tag `latest`. Check it after the run:
   `npm view <package> dist-tags --registry <feed>` shows `latest` on `5.0.0` for the four, and `rc` where it was.
If Build fails on the version guard, the tag does not match
`packages/web-components/package.json`: fix the version through a PR and tag again with the right name.
If Publish says the version already exists, bump to the next `rc.N`.

If the publication of `@iatec/nephos` succeeds and the one of another package fails, the versions already
published stay in the feed: a rerun fails on them, on purpose. Bump to the next `rc.N` for all four packages.

To rerun without a new tag, use **Run pipeline** on the tag (or on `v/5.0.0`)
and set `publish` to true. A rerun of an already published version fails on
purpose.
