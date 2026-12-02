# Toolchain

Vite+, Astro 7, Tailwind 4 and npm, on Node 26. Deploys to Cloudflare
(Workers Builds; issue 145).

Vite+ runs everything it can (issue 152): the bundler, the task runner, the
checks, the tests and CI's setup. Astro's own CLI still builds and serves
the site, because `vp build` and `vp dev` start plain Vite, not Astro, so
those run as tasks through `vp run`.

## What runs what

| Command                | Tool                                                  | Where it runs                    |
| ---------------------- | ----------------------------------------------------- | -------------------------------- |
| `vp install`           | npm, from `package-lock.json`, on `.node-version`     | locally, CI (`setup-vp`)         |
| `vp run check`         | `vp check` (Oxfmt, Oxlint, type check), `astro check` | `build` workflow, locally        |
| `vp run test`          | `astro build`, `vp test run`, the CSP check           | `build` workflow, locally        |
| `vp run ci:check`      | the same as `vp run check`                            | the org `vite-plus / check` gate |
| `vp run build`         | `astro build`, bundled by Vite+'s Vite (Rolldown)     | Cloudflare Workers Builds        |
| `prettier --check`     | Prettier with `.prettierrc`                           | the org lint gate, the hook      |
| `vp run qa`            | Playwright and axe-core, Chromium                     | locally, before a visual change  |
| `vp run consent:probe` | Playwright, Chromium                                  | locally, before a consent change |

The `build` workflow is this repo's own (`.github/workflows/build.yml`). The
lint gate and the `vite-plus` gate are reusable workflows in `nyuchi/.github`
that this repo does not control.

## Vite+

`vite-plus` is a dev dependency, pinned to the release `vp migrate` set up.

- **The bundler.** `package.json` overrides `vite` with
  `npm:@voidzero-dev/vite-plus-core`, so Astro, its Vite plugin and
  `@tailwindcss/vite` all build with Vite+'s Vite (Vite 8 on Rolldown). There
  is one Vite in the tree, not two.
- **Tasks.** Every `package.json` script is run with `vp run`. The repo's Node
  scripts run with `vpx`.
- **Checks.** `vp check` formats, lints and type-checks the TypeScript in one
  pass (`lint.options.typeAware` and `typeCheck` in `vite.config.ts`).
  `astro check` follows it for `.astro` files, which oxc does not type-check.
- **Tests.** `vp test` (Vitest 5). Tests import from `vite-plus/test`, and
  `vite.config.ts` carries their settings.
- **CI.** `voidzero-dev/setup-vp`, pinned to a commit, installs Node from
  `.node-version` and the dependencies, with its cache.

Astro does not read `vite.config.ts`; it takes its Vite settings from
`astro.config.mjs`. The override is what puts it on Vite+'s Vite.

## Two formatters

Prettier and Vite+'s formatter (Oxfmt, through `vp fmt`) both format this
repo, because both org gates are required: the lint gate runs Prettier, and
the `vite-plus` gate runs `vp fmt --check`. Dropping either would fail a gate
this repo cannot change, so both stay, with one set of settings:

- `.prettierrc` mirrors the org's Prettier config, and the lint gate needs it;
- the `fmt` block in `vite.config.ts` mirrors `nyuchi/.github`'s
  `.oxfmtrc.json` (`vp fmt` reads only that block);
- `tests/toolchain.test.ts` fails if the two differ.

Edit one, edit the other in the same change. If the org retires either gate,
remove that formatter's config and the test with it.

`*.astro` stays in `.prettierignore`: the org lint gate runs Prettier without
`prettier-plugin-astro`, so it cannot parse those files. `vp run check`
type-checks them.

## Before a commit, and in the editor

`.githooks/pre-commit` (turned on by `vp install`, through `prepare`) runs
`scripts/pre-commit.mjs`: `vp check --deny-warnings` over the whole
repository when a file it formats or lints is staged; Prettier as the org
lint gate runs it when a file it formats is staged;
and Semgrep (`p/default`) on the staged files when `semgrep` is installed,
failing only on findings on lines the commit changes. Without Semgrep, or
offline, the hook says so and carries on. It is the same hook as
`toddle-enhancement-extension`'s, with that repo's security tests swapped for
the formatters. `git commit --no-verify` skips it; CI runs everything again.

`.vscode/extensions.json` recommends the editor's half of the same checks:
Astro, Oxc (Vite+'s lint and format), Prettier, Semgrep, SonarQube for IDE,
EditorConfig and markdownlint. SonarQube for IDE runs without a
`sonar-project.properties`, which is only needed for connected mode.

## Security checks in CI

- **Dependency audit:** the `audit` job in `build.yml` (README, "Dependency
  audit").
- **Dependency review:** on every pull request,
  `actions/dependency-review-action` fails a change that adds or updates a
  dependency with a known high or critical advisory. It is the step the org's
  `reusable-dependency-review.yml` runs, called directly because that
  workflow cannot set an advisory aside, and GitHub's dependency graph reads
  Vite+'s aliased core (`vite` → `@voidzero-dev/vite-plus-core`) as Vite 1.4.0.
  `build.yml` lists the four advisories set aside for that, and why.
- **CodeQL:** GitHub's default setup (repository settings) scans the
  JavaScript and TypeScript and the workflows. Default setup and a CodeQL
  workflow are alternatives, so there is no workflow here.
