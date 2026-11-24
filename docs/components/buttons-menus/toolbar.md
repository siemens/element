# Toolbar

The **toolbar** groups frequently used actions in one compact container.
It is designed for editor and canvas-based applications, such as graphics editors,
engineering tools, builders and configuration environments.

## Usage ---

A toolbar provides quick access to the tools and commands users need while working on content,
for example selecting, drawing, aligning, zooming or undoing changes.
Related actions are organized in groups that are visually separated by dividers.

### When to use

- When users repeatedly access a set of related tools or commands while working on content, such as a canvas.
- When the actions should stay available at a fixed place without taking up much space.

### Best practices

- Group related actions, for example tools, history or alignment, and order the groups by importance.
- Use icon-only buttons with a tooltip and an accessible label for each action.
- Show the active tool of a group of mutually exclusive tools as selected.
- Keep the number of actions small. Move rarely used actions to a [menu](menu.md).
- Use a [button group](button-group.md) for a few related actions or selections within regular content.
- Use the [content action bar](content-actions.md) for actions that relate to a specific content item,
  such as a card or a list.

## Design ---

### Variants

The toolbar is available in two variants:

- **Floating**: an elevated container which floats above the content, for example centered at the bottom of a canvas.
  Multiple floating toolbars can be placed next to each other along an edge to separate unrelated sets of actions.
- **Docked**: a flat container which is attached to an edge of the content area and spans its full length.
  It can be displayed with a contrasting background or blend into the surrounding background.

### Orientation

Toolbars can be arranged **horizontally** (default) or **vertically**.
Use a horizontal toolbar at the top or bottom and a vertical toolbar at the left or right side of the content.

### Content

Each section of a toolbar can contain the following elements:

- Icon buttons, usually [tertiary buttons](buttons.md)
- Text buttons, for example secondary or danger buttons
- [Dropdown buttons](dropdowns.md) and [split buttons](button-group.md#split-button)
- [Select](../forms-inputs/select.md)
- [Selection buttons](button-group.md#selection-button)

Items behave in one of two ways:

- **Action items** trigger an action when clicked and return to their default state, for example undo and redo.
- **Persistent items** stay selected after being clicked, for example to show the active tool.
  A persistent item keeps its button style and displays its active state.

### Responsive behavior

A toolbar can have any number of sections, but at least one.
It never grows beyond its container, in both orientations.
The toolbar does not collapse its content automatically, so the content placed inside it is the responsibility of the application.
When the available space is limited, collapse sections one at a time, starting from the last,
into an **overflow menu** at the end of the toolbar and separate each section with a divider.

## Code ---

The toolbar is styled using CSS classes from `@siemens/element-theme` and implements the
[WAI-ARIA toolbar pattern](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) using the
[Angular Aria toolbar](https://angular.dev/guide/aria/toolbar) directives directly.
No Element Angular component is required.

Only one item of the toolbar is part of the tab sequence.
The arrow keys move the focus between the items, `Home` and `End` move it to the first and last item.

### Usage

```ts
import { Toolbar, ToolbarWidget } from '@angular/aria/toolbar';
import { SiTooltipDirective } from '@siemens/element-ng/tooltip';

@Component({
  imports: [Toolbar, ToolbarWidget, SiTooltipDirective, ...]
})
```

Apply `ngToolbar` and the `.toolbar` class to the container element.
Structure related items in `.toolbar-group` elements with `role="group"` and mark each interactive item with `ngToolbarWidget`.
Provide an accessible name for the toolbar, each group and each item.

```html
<div ngToolbar class="toolbar" aria-label="Drawing toolbar">
  <div class="toolbar-group" role="group" aria-label="History">
    <button
      type="button"
      class="btn btn-icon btn-tertiary-ghost"
      ngToolbarWidget
      value="undo"
      aria-label="Undo"
      siTooltip="Undo"
      (click)="undo()"
    >
      <si-icon class="icon" [icon]="icons.elementUndo" />
    </button>
    <button
      type="button"
      class="btn btn-icon btn-tertiary-ghost"
      ngToolbarWidget
      value="redo"
      aria-label="Redo"
      siTooltip="Redo"
      [disabled]="!canRedo()"
      (click)="canRedo() && redo()"
    >
      <si-icon class="icon" [icon]="icons.elementRedo" />
    </button>
  </div>
</div>
```

### CSS classes

| Class                                                               | Purpose                                                                                       |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `.toolbar`                                                          | Floating toolbar container (default)                                                          |
| `.toolbar-docked`                                                   | Docked variant without elevation; spans the full edge when placed                             |
| `.toolbar-group`                                                    | Section of related items; consecutive groups are separated by a divider                       |
| `.toolbar-top`, `.toolbar-bottom`, `.toolbar-start`, `.toolbar-end` | Attaches the toolbar to an edge of its closest positioned ancestor (e.g. `position-relative`) |
| `.toolbar-align-start`, `.toolbar-align-end`                        | Aligns a placed floating toolbar to the start or end of its edge (centered by default)        |

Set `orientation="vertical"` on `ngToolbar` (which sets `aria-orientation="vertical"`) for vertical toolbars,
typically together with `.toolbar-start` or `.toolbar-end`.
To keep a distance between a placed floating toolbar and the container edge, add a margin utility on that side,
for example `mb-5` with `.toolbar-bottom`.

!!! note "Recommended `@angular/aria` version"

    Use the latest version of `@angular/aria` (22.2 or later).
    Earlier versions require a unique `value` input on each `ngToolbarWidget` and intercept `Enter` and `Space`
    for legacy selection handling, which prevents native keyboard activation of buttons.

Use the `disabled` input of `ngToolbarWidget` instead of the native `disabled` attribute.
Because `softDisabled` on `ngToolbar` defaults to `true`, disabled items stay focusable with `aria-disabled="true"` so users can discover them.
Guard click handlers against the disabled state (or set `[softDisabled]="false"` on `ngToolbar`) so soft-disabled items cannot be activated via keyboard.

By default, a docked toolbar uses `background-1`. To display it without a contrasting background
or match a different surrounding surface, apply the corresponding
[color utility class](../../fundamentals/colors/ui-colors.md#contextual-colors), for example `background-0`:

```html
<div ngToolbar class="toolbar toolbar-docked background-0" aria-label="Drawing toolbar">...</div>
```

To combine multiple floating toolbars along the same edge, omit the placement classes on the toolbars and
place them inside a shared positioned flex container. Use `pe-none` on the container and `pe-auto`
on each toolbar so clicks outside the toolbars pass through to the underlying content.

```html
<div class="position-relative">
  <canvas></canvas>
  <div
    class="position-absolute bottom-0 start-0 end-0 d-flex justify-content-center gap-4 mb-5 pe-none"
  >
    <div ngToolbar class="toolbar pe-auto" aria-label="Editor toolbar">...</div>
    <div ngToolbar class="toolbar pe-auto" aria-label="Alignment toolbar">...</div>
  </div>
</div>
```

### Floating toolbar

The following example shows a floating toolbar positioned over a workspace.
Change **Placement** to attach the toolbar to another edge, change **Alignment** to position it at the
start, center or end of the edge, or enable **Multiple toolbars** to combine two floating toolbars.

<si-docs-component example="si-toolbar/si-toolbar-floating" height="450"></si-docs-component>

### Docked toolbar

The following example shows a docked toolbar within an application with an application header and a
vertical navigation.
Enable **Dock to application layout** to place the toolbar directly in the application layout next to
the application header and vertical navigation in the regular layout flow, or enable **Without
background** to blend the toolbar into the surrounding `background-0` surface.

<si-docs-component example="si-toolbar/si-toolbar-docked" height="600"></si-docs-component>

### Toolbar content

Toolbar items can be any interactive element, such as buttons, dropdown and split buttons,
`si-select` or selection buttons. Mark each of them with `ngToolbarWidget`.
For persistent items, keep the button's variant class (for example `btn-tertiary-ghost`), toggle the `active` class, and set `aria-pressed`.

<si-docs-component example="si-toolbar/si-toolbar-content" height="400"></si-docs-component>

### Overflow

The toolbar never grows beyond its container. By default, items that do not fit are clipped.
The overflow behavior is controlled on `.toolbar` itself, so it can be changed with regular CSS,
for example with the `overflow-auto` class to make the toolbar scrollable:

```html
<div ngToolbar class="toolbar overflow-auto" aria-label="Drawing toolbar">...</div>
```

The recommended approach is to collapse entire sections one at a time, starting from the last, into a single overflow menu at the end of the toolbar, keeping the original order and separating each section with a divider. Change the workspace width in the following example to see sections collapse into the overflow menu.
Remove collapsed sections from the toolbar instead of only hiding them, so that their actions are not reachable via the keyboard.

<si-docs-component example="si-toolbar/si-toolbar-overflow" height="400"></si-docs-component>
