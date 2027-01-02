# Developing Siemens Element

## Prerequisites

- [Git](https://git-scm.com/) to clone the repository
- [Git LFS](https://git-lfs.github.com/) to fetch test assets
- [NodeJS](https://nodejs.org/) version as specified in the [package.json](https://github.com/siemens/element/blob/main/package.json)
- [pnpm](https://pnpm.io/) v11 or higher — enable via [corepack](https://nodejs.org/api/corepack.html) (`corepack enable`) or install with `npm install -g pnpm`

To run the documentation, you will also need:

- [Python](https://www.python.org/) version as specified in the [pyproject.toml](https://github.com/siemens/element/blob/main/pyproject.toml)
- [UV](https://uv.readthedocs.io/en/latest/) to manage Python virtual environments

## Installation

Setting up the development environment:

```shell
git clone git@github.com:siemens/element.git
cd element
git lfs install
pnpm install
```

## Building

We use path mappings within the repository.
For development builds and unit tests, they point to the sources,
so building submodules is not necessary.

To build modules use the available pnpm scripts:

```shell
# Build all modules
pnpm run build:all

# Build a specific module. See package.json for available modules.
pnpm run <module-name>:build

# E.g. build the translation layer
pnpm run translate:build
```

## Translatable component text

See the [translation abstraction](https://element.siemens.io/contributing/translation/) guide
for declaring and rendering translatable text, extracting keys, and testing translation behavior.

## Running the example application

Run the example application with the corresponding pnpm script:

```shell
# Run the example application
pnpm run start
```

## Linting and formatting

We use [ESLint](https://eslint.org/) and [Stylelint](https://stylelint.io/) for linting and [Prettier](https://prettier.io/) for formatting.
Use the following pnpm scripts to lint and format the code:

```shell
# Format all modules
pnpm run format

# Lint all modules
pnpm run lint:ng

# Lint styles
pnpm run lint:scss
```

CI checks for spelling mistakes using [typos](https://github.com/crate-ci/typos).
To run it locally, install it and run `typos` in the repository root. Add false
positives to `_typos.toml`.

## Third-party agent skills

Third-party agent skills are managed through [skills.sh](https://skills.sh/).
Use `pnx skills` to add or update them so their sources and hashes are recorded
in `skills-lock.json`.

When adding a third-party skill, add its path under `.agents/skills/` to
`.prettierignore`. Third-party skill sources must not be reformatted by this
repository's Prettier configuration.

## Element skill evaluation

`tools/skill-eval` checks whether OpenCode loads the checked-out Element skill and
completes tasks in the official Element starter using the published documentation.
See the [Element skill evaluation guide](https://element.siemens.io/contributing/skill-evaluation/)
for how trials run, how to interpret the results, and how to add a case.

Run the **Element Skill Evaluation** workflow from GitHub Actions. It needs the
`SKILL_EVAL_API_KEY` and `SIEMENS_NPM_TOKEN` secrets and uploads the reports as an
artifact. Open `promptfoo.html` to review the results.

To run locally (requires access to the Siemens npm registry):

```shell
pnpm install --filter @siemens/element-skill-eval --frozen-lockfile
pnpm --filter @siemens/element-skill-eval exec playwright install chromium

export SKILL_EVAL_API_KEY='<api-key>' SKILL_EVAL_PROVIDER=openai SKILL_EVAL_MODEL='<model-id>'
pnpm skills:eval --repeat 3

# Promptfoo options are passed through, for example to run a single case
pnpm skills:eval --filter-pattern form-validation

# Promptfoo show report
pnpm --filter @siemens/element-skill-eval exec promptfoo view

# Tooling checks without model calls
pnpm skills:eval:lint
CI=true pnpm skills:eval:test
pnpm --filter @siemens/element-skill-eval test:integration
```

| Variable              | Purpose                                                                   |
| --------------------- | ------------------------------------------------------------------------- |
| `SKILL_EVAL_API_KEY`  | API key for the OpenCode provider                                         |
| `SKILL_EVAL_PROVIDER` | OpenCode provider ID, such as `anthropic` or `openai`                     |
| `SKILL_EVAL_MODEL`    | Model ID within that provider                                             |
| `SKILL_EVAL_BASE_URL` | Optional API base URL, for example of a compatible gateway                |
| `SKILL_EVAL_FIXTURE`  | Optional absolute path to a starter from `pnpm skills:eval:prepare`       |
| `SKILL_EVAL_OUTPUT`   | Optional report directory; default `tools/skill-eval/results/<timestamp>` |

Each report contains `promptfoo.html` and one folder per trial with the transcript, changed
files, verifier logs, and screenshots.

In `result.json`, `metadata.checks` records each check as `passed`, `failed`, `skipped`, or
`error`. Failed assertions appear in the report. Provider and verifier errors fail the run.

The agent can only read files, edit `src/`, load the Element skill, and fetch
`element.siemens.io`. It has no shell. This is not a sandbox for the generated code the
verifier runs, so use a limited API key on a disposable machine.

## API Goldens

We guard our APIs against unintentional changes using API goldens based on [API Extractor](https://api-extractor.com/).
Whenever the public API is changed, the corresponding golden must be updated.

`protected` members are considered internal and are excluded from the public API report.

Library builds set `compilerOptions.incremental` to `false` in `tsconfig.lib.json`.
Restoring ng-packagr's cached TypeScript build information can change declaration ordering
without source changes, causing spurious API golden differences on repeated builds.
Angular's disk cache remains enabled, including for unit tests and the dev server.
Browser test builds use `tsconfig.spec.json`, independently of the library compiler settings.

```shell
# Build and updates the API goldens. This is the main command needed for local development.
pnpm run api-goldens:build-accept

# Update the API goldens without building. !Important: APIs are generated based on the build output.
pnpm run api-goldens:accept

# Check the API goldens without updating them. !Important: this requires a build first.
pnpm run api-goldens:test
```

## Unit Tests

Run the unit tests using the corresponding pnpm script:

```shell
pnpm run <module-name>:test
```

## Previewing release notes

To preview the release notes that semantic-release would generate from the
currently checked-out branch, run:

```shell
node tools/semantic-release/preview.js
```

The script detects the current branch and prints the prospective release notes
to standard output. It runs semantic-release in dry-run mode without prepare,
publish, Git, or GitHub plugins, so it does not modify files, create tags, or
publish a release.

## E2E Tests

Our E2E tests are built with [Playwright](https://playwright.dev/).
To ensure reliable screenshots, those tests must always be run in a container.
The local test script uses [Podman](https://podman.io/) by default.

To run the E2E tests, use the following commands:

```shell
# On linux the host parameter can be omitted
pnpm run start --allowed-hosts true --host 0.0.0.0
# Build all dashboards artifacts and start the server
pnpm run dashboards-demo:build-and-run-all
# Build all ESM dashboards artifacts and start the server
pnpm run dashboards-demo:build-and-run-all:esm

# Run the E2E tests on another terminal
./e2e-local.sh

# Run tests for the webpack dashboards demo only
./e2e-local.sh run '--project=dashboards-demo/*'

# Run tests for the ESM dashboards demo only
./e2e-local.sh run '--project=dashboards-demo-esm/*'

# To update the test snapshots that requires updating append `update`
./e2e-local.sh update

# To update all test snapshots, append `update-all`
./e2e-local.sh update-all

# To only update a specific test, append the file name. Glob patterns are supported.
./e2e-local.sh update <test-file-name>

# To run specific static tests, use --grep and restrict to the static spec:
./e2e-local.sh run --grep 'buttons/buttons|badges/default'
```

Available parameters for `e2e-local.sh`:

```shell
.e2e-local.sh [run|a11y|vrt|update|update-all] [test-file-name]

# Environment variables:
# - CONTAINER_ENGINE: Override the container engine command (default: podman)
# - PORT: Override the port for the example application (default: 4200)
# - LOCAL_ADDRESS: Override the local address for the example application (default: localhost)
```

### Use Docker instead of Podman

To use Docker, override the default container engine:

```shell
CONTAINER_ENGINE=docker ./e2e-local.sh
```

On Linux, Podman avoids the root-owned files that Docker can create when updating screenshots.

### Using Rancher Desktop on Windows instead of Docker

Setup notes for Rancher Desktop on Windows:

1. Install [WSL 2](https://learn.microsoft.com/en-us/windows/wsl/install)
2. Download and install [Rancher Desktop](https://rancherdesktop.io/)
3. Start Rancher Desktop and tick the "Enable networking tunnel" checkbox under File > Preferences > Network

To use Rancher's Docker engine, override the default container engine:

```shell
CONTAINER_ENGINE=docker ./e2e-local.sh
```

Note: In case of high CPU usage, there might be an issue with the Remote
Desktop service or Vmmem using lots of CPU in idle state. If you don't need GUI
apps then you can disable WSLg which should resolve the issue:

1. Create the file `%USERPROFILE%\.wslconfig` if it doesn't already exist and add the following:

   ```
   [wsl2]
   guiApplications=false
   ```

2. Restart WSL by running wsl --shutdown

## Documentation

We use [Zensical](https://zensical.org/) to build the documentation.
To have visible example code, run the example application first.

```shell
# Serve the documentation locally (without API documentation)
pnpm run docs:serve
```

Open the documentation at `http://localhost:8000`. The documentation and embedded
examples both use `localhost` to avoid cross-site browser storage restrictions.

For details on how the documentation is built, see the
[documentation architecture](https://element.siemens.io/contributing/documentation/).

### API documentation

```shell
# Extract API data and generate reference pages into docs/api/ (gitignored, do not edit)
pnpm run docs:generate-api
# Build the site with API documentation
pnpm run docs:build:api
# Preview the site with API documentation
pnpm run docs:serve:api
# Fast build without API documentation
pnpm run docs:build
```

Rerun `docs:generate-api` when library sources change. The preview does not re-extract APIs or regenerate reference pages.
The script runs `element-docs extract` with the root `api-docs.config.ts`, and then runs `uv run element-docs-zensical generate-pages` with the settings under `extra.element_docs` in `mkdocs.yml`.
To regenerate only the JSON artifacts, run `pnpm exec element-docs extract`. If the JSON is already current and you only need to regenerate the reference pages, run `uv run element-docs-zensical generate-pages`.

### Checks

```shell
# Unit tests
CI=true pnpm run docs:test
# Python tests
pnpm run docs:test:py
```

### General writing style guide

To ensure clarity and consistency, follow these writing style guidelines:

- Use concise, straightforward language.
- Avoid jargon unless necessary. If using technical terms, provide a brief explanation.
- Tailor the tone to be professional yet approachable, with a focus on helping users find the information they're looking for.

#### Capitalization and formatting

Element uses sentence case for all text. This means:

- Capitalize only the first word of a sentence or phrase.
- Names (e.g., Siemens, Switzerland, Element) and acronyms (e.g., FAQ, API) must always be capitalized.
- Avoid unnecessary capitalization for emphasis or decoration.
- Component names are also written in sentence case and should not be capitalized.

Use bullet points for lists, but avoid excessive nesting.

#### Chapter structure

Each chapter must include:

- Introduction: A brief overview of the component purpose.
- Usage section:
  - **What it does:** Explain the component's functionality, role, and variations.
  - **When to use:** Outline ideal scenarios and when it’s not suitable.
  - **Best practices:** Provide actionable tips for effective and accessible usage.
- Design section: Highlight key design elements, visuals, and behavior across states.
- Code section: Include implementation examples, API references, and integration tips.

### Code section

Embed the API for relevant components, directives, services, pipes, and types
instead of linking to it. Put API macros on their own lines, outside prose paragraphs.
Export local APIs through the public entry point declared in `ng-package.json`.
The compiler extractor discovers those exports automatically; no documentation
barrel or separate documentation tsconfig is needed.

To enhance the docs with live examples and API specs, use these tags and Jinja macros in the Markdown files:

- `<si-docs-component example="si-example-1/si-example-1"></si-docs-component>`  
  The path in the example is relative from the example base url and only
  requires the subfolder and example name.
- `[[ api('SiExampleComponent') ]]`  
  Shows the input parameters, output parameters, and public attributes of a component, directive, service, pipe, or class. Optional keyword arguments: `package`, `heading`, `no_heading=True`, `hide_implicitly_public=True`.
- `[[ api_type('SiExampleInterface') ]]`  
  Shows compact documentation for a type alias, interface, enum, function, or member. Optional keyword arguments: `package`, `heading`, `no_heading=True`.
- `[[ api_types() ]]`  
  Shows the types referenced by the `api()` and `api_type()` calls in the same file.
  Place it once per file after the API embeds to get local type documentation links.
