# Element skill evaluation

!!! warning "For Element contributors only"

    This guide explains how Element evaluates its [agent skill](../get-started/agent-skill.md).
    For setup, commands, and environment variables, see the [developer guide](../DEVELOPER.md#element-skill-evaluation).

The evaluation in `tools/skill-eval/` checks whether a coding agent loads the Element skill and whether it completes a requested change to the official Element starter.
For example, when asked to add a contact form, the agent might load the skill and build a form that compiles but fails to associate error messages with the right fields.
The session transcript shows whether the agent used the skill. A browser test catches the form error.

## Overview

A **case** pairs a request with checks for the expected behavior. A **trial** is one attempt at a case.
For example, running three cases with `--repeat 3` produces nine trials.

```text
pnpm skills:eval
  Prepare the Element starter once
  Promptfoo runs each case and repeat
    ├─ OpenCode edits a fresh copy of the starter
    │    └─ Session transcript ──► routing, token usage, cost
    └─ Verify the changed application
         ├─ Change scope, lint, build, unit tests
         └─ Successful build ──► Chromium: behavior, accessibility, layout
  Write the Promptfoo reports and retain evidence for each trial
```

| Part                                                                                         | Responsibility                                                                                     |
| -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| [Promptfoo](https://www.promptfoo.dev/docs/guides/test-agent-skills/) (`promptfooconfig.ts`) | Selects cases, runs repeats, applies the routing and task assertions, and writes the reports.      |
| Element provider (`src/provider.ts`)                                                         | Manages the temporary workspace, coordinates each trial, and maps the results to Promptfoo scores. |
| [OpenCode](https://opencode.ai/docs/skills/) (`src/agent/`)                                  | Runs the selected model with the skill available and exports the session transcript.               |
| Verifiers (`src/grading/`)                                                                   | Run the starter's project checks and exercise the built application with Playwright and axe.       |

The evaluation uses `skills/element/SKILL.md` from the current checkout and the **published** documentation at `element.siemens.io`.
Changes to the local [Markdown export and `llms.txt`](documentation.md#markdown-export-and-llmstxt) only reach the agent after publication.

## Evaluation cases

Each case in `tools/skill-eval/cases/` specifies a prompt, a route, and a Playwright function called `verifyPage`.
The agent receives the prompt and shared task instructions. The verifier runs the checks after the session ends.

| Case              | Route      | What the browser checks                                                                                                                              |
| ----------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `page-header`     | `/devices` | The overview uses the [Element page header](../fundamentals/layouts/header.md), lists the requested devices, and confirms the **Add device** action. |
| `form-validation` | `/contact` | Empty fields have associated error messages, an invalid email prevents saving, and valid input produces a **Saved** status.                          |
| `registered-icon` | `/actions` | The **Refresh devices** button renders the Element refresh SVG and shows a status message when activated with Enter.                                 |

## How a trial runs

1. **Prepare the workspace.** `src/fixture/` copies the starter's sources into a temporary directory. Trials share the installed dependencies. Each trial starts a new OpenCode session, and Promptfoo response caching is disabled.
2. **Run the agent.** The provider checks that OpenCode has registered the skill. The model decides whether to load it. The agent can inspect the project, fetch Element documentation, and edit application code under `src/`. It has no shell access.
3. **Verify the project.** The provider compares the sources before and after the session. Changes outside `src/` or to `*.spec.ts` files fail the task and skip further verification. Otherwise, the verifier runs `lint`, `lint:sass`, `build`, and `test` from the starter.
4. **Verify the page.** If the build succeeds, Playwright opens the case's route in Chromium and runs `verifyPage` at 1280 px. It then checks the resulting page for axe violations and horizontal overflow at 1280 px and 375 px.

The verifier executes generated code on the host. Use a disposable machine and a limited API key for local evaluations.

## Reading the results

Open `promptfoo.html` to compare trials. Promptfoo evaluates two equally weighted assertions:

- **Routing** passes when the transcript contains a successful call to load the `element` skill.
- **Task** passes when the changes stay in scope and all project and browser checks pass.

Both assertions must pass for the trial to pass. A score of `0.5` means exactly one passed.
For example, if the agent loads the skill but the contact form fails to compile, routing passes and the task fails.
Start with `build.log` in the trial directory. The browser checks were skipped, so this trial contributes no behavior, accessibility, or layout score.

### Trial evidence

By default, local runs write `promptfoo.json` and the HTML report to `tools/skill-eval/results/<timestamp>/`.
Each trial has a `<case-id>-<repeat>` directory, for example `form-validation-2/`.
Start with `metadata.checks` in `result.json` to see which checks passed, failed, or were skipped and whether the agent or verifier encountered an error.

| File                                                              | What to look for                                                                                                 |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `result.json`                                                     | Grades, check outcomes and reasons, metric coverage, session duration, token usage, and cost.                    |
| `transcript.json`                                                 | When the agent loaded the skill, which documentation it fetched, and what it did next.                           |
| `changes.json`                                                    | The contents of each changed file before and after the session.                                                  |
| `lint.log`, `lint-sass.log`, `build.log`, `test.log`              | Diagnostics from the starter's scripts.                                                                          |
| `axe-<width>.json`, `page-<width>.png`                            | Accessibility findings and a screenshot at each viewport width.                                                  |
| `behavior.png`, `behavior.aria.yml`, `behavior.html`, `trace.zip` | The page state when a behavior check failed. Playwright also retains the trace for other browser check failures. |

### Comparing trials

Check `metadata.coverage` in `result.json` before comparing scores. It counts how many of the six metrics could be scored: lint, build, unit tests, behavior, accessibility, and layout.
A metric contributes to the average only when all its checks ran. For example, a violation at either width fails accessibility, but an interrupted run with only one width checked leaves that metric unscored.

Token usage covers the whole session. Prompt tokens include cache reads and writes, and completion tokens include reasoning.
`metadata.tokens` preserves the original OpenCode counts. `latencyMs` measures the agent session and excludes project and browser verification.

Use repeats to see how consistently the agent completes each case. A single run evaluates one skill revision with one model.
To compare revisions, use the same cases, model, and prepared starter, and account for changes to the published documentation.

## Adding a case

1. Create `tools/skill-eval/cases/<id>.ts` using the `EvaluationCase` interface in `cases/types.ts`. Write the request as a developer would ask it and specify the route to open.
2. Implement `verifyPage` with Playwright. Exercise the interaction and check its visible or accessible result. The shared verifier already checks the build, accessibility, and page width.
3. Register the case in `cases/index.ts`. Update the expected case and metric counts in `src/evaluation-config.spec.ts` and run `pnpm skills:eval:test`.
4. Run the case on its own with `pnpm skills:eval --filter-pattern <id>` and inspect the trial evidence before running the full suite.

## Continuous integration

The regular build validates the skill format with `skills-ref` and checks the evaluation tooling with `skills:eval:lint` and `skills:eval:test`. These checks run without calling a model.
The manually triggered **Element Skill Evaluation** workflow runs the browser and OpenCode integration tests, prepares the starter, and evaluates the selected model with one, three, or five repeats per case.
It uploads the reports as a GitHub Actions artifact. Failed assertions appear in the report. Provider or verifier errors fail the workflow.
