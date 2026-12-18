# AI agent instructions

This page collects practical Element instructions, common pitfalls, and implementation rules for AI
agents (and developers) building Angular applications with Siemens Element.

## Ecosystem and Angular conventions

- **Packages**: Element libraries are published under the `@siemens/*` scope (including
  `@siemens/element-ng`, `@siemens/charts-ng`, `@siemens/maps-ng`, `@siemens/dashboards-ng`,
  `@siemens/native-charts-ng`, `@siemens/element-theme`, `@siemens/element-icons`, and
  `@siemens/element-translate-ng`). Some legacy or non-public packages use the `@simpl/*` prefix.
- **Documentation first**: Always consult the Element documentation for layouts, patterns,
  component APIs, and exact import paths before implementing UI. Note that CSS helper classes such
  as `card` and `button` are documented as components.
- **Modern Angular**: Use standalone components, Angular Signals for state management, and
  TypeScript strict mode. Import Element symbols individually from their documented secondary entry
  points and double-check exact import and type names.
- **Prefer built-in components**: Reuse existing Element components, utility classes, and
  documented layouts instead of implementing custom components or custom CSS. Avoid UX antipatterns
  such as card-in-card layouts, and apply elevation sparingly and according to the
  [elevation guidelines](../fundamentals/elevation.md).

## Layouts

Element supports two content area behaviors (see
[Content layouts](../fundamentals/layouts/content.md)):

- **Full-scroll (non-fixed-height) layout**: The page grows vertically and scrolls naturally. Do
  **not** apply `si-layout-fixed-height` or `h-100` in a full-scroll layout—these classes are not
  needed. Only place `si-layout-main-padding` on the main content container for responsive padding.
- **Fixed-height layout**: The application fills the viewport height and manages overflow with inner
  scrollbars. In a fixed-height layout, flex layout classes must be applied continuously from the
  root down to the container that needs to grow:

  1. Apply `has-navbar-fixed-top si-layout-fixed-height h-100` on the root layout element.
  2. Shell components—`<si-application-header>` (previously `<si-navbar-primary>`),
     `<si-navbar-vertical>`, and `<si-side-panel>`—do not need additional layout classes.
  3. Use the documented page header pattern instead of rendering the application title in a custom
     way.
  4. Place `si-layout-main-padding` on the main **content** container (below/after the header
     elements, not wrapping them) so the content area gets responsive padding.
  5. Also add `si-layout-fixed-height` to that content container (and `mb-6` if there is a
     toolbar).
  6. Chain `si-layout-fixed-height` all the way down on every intermediate container that needs to
     grow, but **not** on the individual leaf components inside that container.
  7. Never reimplement these layout classes—use the built-in classes provided by
     `@siemens/element-theme`.

## Components that collapse to zero height

Some components, such as `<si-tree-view>` and `<si-list-details>`, collapse to `0` height and appear
invisible unless they have an explicit minimum height or flex layout helper classes around them.

## Slot-based content projection

Some components, such as `<si-dashboard-card>`, rely on declarative patterns or content projection
with slot attributes (for example, `body` without parentheses). Always check the component's
documentation examples before implementing it—omitting required slot attributes can cause content to
be invisible or fail to work.

## Form controls in `<si-form-item>`

When using `<si-form-item>` for form controls (inputs, checkboxes, selects), do **not** add a
`.form-check` wrapper `<div>` around the input—`<si-form-item>` handles layout and label association
itself. The `.form-check` wrapper is only needed for native HTML markup **without**
`<si-form-item>`.

**Correct:**

```html
<si-form-item label="Enable feature">
  <input type="checkbox" class="form-check-input" />
</si-form-item>
```

**Wrong:**

```html
<si-form-item label="Enable feature">
  <div class="form-check">
    <input type="checkbox" class="form-check-input" />
  </div>
</si-form-item>
```

## Tables

For tables, use either Bootstrap tables with Element utility classes or `@siemens/ngx-datatable`.
Check the Element documentation for setup and usage details.

## Styling, utility classes, and design tokens

- Prefer Element's Bootstrap-like utility classes over custom styles, and do not use utility classes
  as CSS or DOM targeting selectors.
- When custom styles are needed, use Siemens system tokens instead of hardcoded values:
  - **SCSS**: import `@use '@siemens/element-theme/src/styles/variables';` and reference tokens such
    as `variables.$si-sys-color-text-primary` or `variables.$si-sys-sizing-spacing-x-50`.
  - **Plain CSS**: use the corresponding `--si-sys-*` custom properties.

## Icons

- Always verify icon names in the `@siemens/element-icons` documentation/catalog rather than
  guessing or inventing names.
- Do not use stacked icons unless explicitly necessary.

## Translating Figma designs to Element

- Use Figma design tokens as variables and inspect the application or example layer rather than
  generic component sheets. Analyze the structure before implementing rather than copying blindly.
- Component names in Figma may differ from the actual Angular component APIs—always verify the
  component in the Element documentation.
- For elements annotated with `data-name="*"`, start at the top of the hierarchy and look up
  matching components in the Element documentation. Inner annotated nodes may be internal children
  of a parent component rather than directly usable standalone components, and some nodes may not be
  library components at all.
