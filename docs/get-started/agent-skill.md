# Agent skill

The Element repository provides an
[agent skill](https://github.com/siemens/element/blob/main/skills/element/SKILL.md) that teaches AI
coding agents (e.g. GitHub Copilot, Claude Code, OpenCode) how to work with Siemens Element. The
skill guides the agent to use version-matched component APIs, examples, patterns, and Figma mappings,
as well as the official design-system guidance.

The skill is currently experimental. We welcome your feedback—please share your experience or
suggestions by [creating an issue on GitHub](https://github.com/siemens/element/issues).

## Installation

Run the following command in the root of your project:

```bash
npx skills add siemens/element --skill element
```

The skill only needs file reading and HTTP fetch access to the Element documentation site
(`https://element.siemens.io`). No additional scripts, tokens, or runtimes are required.

## Don't combine with the Element MCP server

Use either the agent skill or the [Element MCP server](element-mcp.md), not both in the same
project. Both give the agent access to Element documentation, so enabling them together can cause
problems:

- **Conflicting sources:** The skill reads version-matched documentation from
  `element.siemens.io` via `llms.txt`, while the MCP server returns results from its own bundled
  data. If the two are based on different Element versions, the agent may mix APIs or examples that
  don't match your project.
- **Unclear precedence:** The agent has to decide which source to trust, which can lead to
  inconsistent answers between prompts.
- **Duplicated context:** The same documentation is loaded twice, which uses up more of the agent's
  context window and can reduce response quality.

If you already use the MCP server and want to try the skill, disable the MCP server in your tool
configuration first.

## When to use

The agent uses the skill to:

- Select, add, and configure Element Angular components across `@siemens/element-ng`,
  `@siemens/dashboards-ng`, `@siemens/charts-ng`, `@siemens/maps-ng`,
  `@siemens/element-translate-ng`, `@siemens/element-theme`, and `@siemens/element-icons`
- Look up component inputs, outputs, properties, methods, secondary entry points, examples, and
  related APIs
- Build layouts and larger UI sections from Element fundamentals and patterns
- Translate Figma components into matching Element Angular implementations
- Find, verify, and register `@siemens/element-icons` icons
- Apply Element design, theming (including `@simpl/brand`), accessibility, UX writing, and
  migration guidance
- Debug and review Element code for API, layout, accessibility, and setup mistakes

## Code generation from Figma

The skill lets agents generate Element code from Figma designs without setting up
[Figma Code Connect](https://www.figma.com/code-connect-docs/). Element publishes a version-matched
mapping (`figma-mappings.json`) between Figma component node IDs and Element documentation paths
and Angular components, which the agent uses to:

1. Extract the component node ID from the Figma resource, for example from the `node-id` URL
   parameter
2. Look up the matching Element documentation path and Angular component for your installed Element
   version
3. Read the component API, usage guide, and Angular example before generating code

If a Figma component has no Element mapping, the agent falls back to requirement-based component
selection from the Element documentation instead of inventing an API.

Example prompt:

```text
Implement this Figma frame with Element components:
https://www.figma.com/design/<file-key>/<file-name>?node-id=<node-id>
```

## Example prompts

- "Add an Element datepicker to the settings form"
- "Implement this Figma frame with Element components"
- "Migrate this project to Element v51"
- "Review this page for Element layout and accessibility issues"

## Learn more

- [Skill source on GitHub](https://github.com/siemens/element/blob/main/skills/element/SKILL.md)
- [AI agent instructions](ai-instructions.md)
- [Build with AI (MCP server)](element-mcp.md)
