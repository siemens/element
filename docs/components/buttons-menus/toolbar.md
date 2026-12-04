# Toolbar

The **toolbar** groups frequently used actions in a compact container,
typically in editor and canvas-based applications such as graphics editors, engineering tools and builders.

## Usage ---

It provides quick access to tools and commands used while working on content, such as selecting, drawing, aligning or zooming.
Related actions are grouped and separated by dividers.

### When to use

- When users repeatedly access a set of related tools or commands while working on content, such as a canvas.
- When the actions should stay available at a fixed place without taking up much space.

### Best practices

- Group related actions and order the groups by importance.
- Use icon-only buttons with a tooltip and an accessible label for each action.
- Keep the number of actions small. Move rarely used actions to a [menu](menu.md).
- Use the [content action bar](content-actions.md) for actions that relate to a specific content item,
  such as a card or a list.

## Design ---

### Variants

The toolbar is available in two variants:

- **Floating:** An elevated container positioned over the content.
  Multiple floating toolbars can be placed next to each other to separate unrelated actions.
- **Docked:** A flat container attached to an edge of the content area, spanning its full length.
  It can have a contrasting background or blend into the surrounding background.

### Orientation and position

Toolbars can be arranged **horizontally** or **vertically**, independently of their position within the content area.

- **Horizontal:** Typically positioned along the top or bottom, but can also float in the center of the content area.
- **Vertical:** Typically positioned along the left or right side, including centered or floating positions.

The position should reflect the working context and keep frequently used actions easily accessible without obstructing the content.

### Content

Each section of a toolbar can contain any type of controls, such as [label and icon buttons](buttons.md), [select](../forms-inputs/select.md)
or [selection buttons](button-group.md#selection-button).

Items behave in one of two ways:

- **Action items** trigger an action when clicked and return to their default state, for example undo and redo.
- **Persistent items** stay selected after being clicked, for example to show the active tool.
  A persistent item keeps its button style and displays its active state.

### Responsive behavior

When the available space is limited, collapse sections one at a time, starting from the last,
into an **overflow menu** at the end of the toolbar and separate each section with a divider.

## Code ---

The toolbar implements the [WAI-ARIA toolbar pattern](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/)
based on the [Angular Aria toolbar](https://angular.dev/guide/aria/toolbar).
Only one item of the toolbar is part of the tab sequence.
The arrow keys move the focus between the items, `Home` and `End` move it to the first and last item.

### Usage

```ts
import { ToolbarWidget } from '@angular/aria/toolbar';
import { SiToolbarComponent, SiToolbarGroupComponent } from '@siemens/element-ng/toolbar';

@Component({
  imports: [SiToolbarComponent, SiToolbarGroupComponent, ToolbarWidget, ...]
})
```

Structure the items in `si-toolbar-group` elements and mark each item with the `ngToolbarWidget` directive.
Provide an accessible name for the toolbar, the groups and each item.

```html
<si-toolbar aria-label="Drawing toolbar">
  <si-toolbar-group aria-label="History">
    <button
      type="button"
      class="btn btn-icon btn-tertiary-ghost"
      ngToolbarWidget
      value="undo"
      aria-label="Undo"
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
      [disabled]="!canRedo()"
      (click)="redo()"
    >
      <si-icon class="icon" [icon]="icons.elementRedo" />
    </button>
  </si-toolbar-group>
</si-toolbar>
```

The `value` of each item must be unique within the toolbar, as `@angular/aria` versions before 22.2 require it.
It can be omitted when using `@angular/aria` 22.2 or later.

Use the `disabled` input of `ngToolbarWidget` instead of the native `disabled` attribute.
Disabled items stay focusable by default, so that users can discover them, but they cannot be activated.

By default, a docked toolbar uses `background-1`. To display it without a contrasting background
or match a different surrounding surface, apply the corresponding
[color utility class](../../fundamentals/colors/ui-colors.md#contextual-colors), for example `background-0`:

```html
<si-toolbar variant="docked" class="background-0" aria-label="Drawing toolbar">...</si-toolbar>
```

To combine multiple floating toolbars along the same edge, omit `placement` on the toolbars and
place them inside a shared positioned flex container. Use `pe-none` on the container and `pe-auto`
on each toolbar so clicks outside the toolbars pass through to the underlying content.

```html
<div class="position-relative">
  <canvas></canvas>
  <div
    class="position-absolute bottom-0 start-0 end-0 d-flex justify-content-center gap-4 mb-5 pe-none"
  >
    <si-toolbar class="pe-auto" aria-label="Editor toolbar">...</si-toolbar>
    <si-toolbar class="pe-auto" aria-label="Alignment toolbar">...</si-toolbar>
  </div>
</div>
```

### Floating and docked toolbar

The following example shows floating and docked toolbars within an application
with an application header and a vertical navigation.
Use the navigation to switch between the floating and the docked variant and change the placement
to attach the toolbar to another edge of the workspace.
In the floating variant, change **Alignment** to position the toolbar at the start, center or end
of the edge, or enable **Multiple toolbars** to combine two floating toolbars.
In the docked variant, enable **Dock to application layout** to place the toolbar directly in the
application layout next to the application header and vertical navigation in the regular layout flow,
or enable **Without background** to blend the toolbar into the surrounding `background-0` surface.

<si-docs-component example="si-toolbar/si-toolbar" height="600"></si-docs-component>

### Toolbar content

Toolbar items can be any interactive element, such as buttons, dropdown and split buttons,
`si-select` or selection buttons. Mark each of them with `ngToolbarWidget`.
For persistent items, keep the button's variant class (for example `btn-tertiary-ghost`), toggle the `active` class, and set `aria-pressed`.

<si-docs-component example="si-toolbar/si-toolbar-content" height="400"></si-docs-component>

### Overflow

The toolbar never grows beyond its container. By default, items that do not fit are clipped.
The overflow behavior is controlled on `si-toolbar` itself, so it can be changed with regular CSS,
for example with the `overflow-auto` class to make the toolbar scrollable:

```html
<si-toolbar class="overflow-auto" aria-label="Drawing toolbar">...</si-toolbar>
```

The recommended approach is to collapse entire sections one at a time, starting from the last, into a single overflow menu at the end of the toolbar, keeping the original order and separating each section with a divider. Change the workspace width in the following example to see sections collapse into the overflow menu.
Remove collapsed sections from the toolbar instead of only hiding them, so that their actions are not reachable via the keyboard.

<si-docs-component example="si-toolbar/si-toolbar-overflow" height="400"></si-docs-component>

[[ api('SiToolbarComponent') ]]

[[ api('SiToolbarGroupComponent') ]]

[[ api_types() ]]
