---
description: A side panel is a layout container that pushes in from the side of an application.
---

# Side panel

The **side panel** is a layout container that pushes-in from the
right side of an application (for left-to-right/LTR orientation).

## Usage ---

The side panel is used to display additional content or functionality that is
related to the main content of a page.

![Side panel](images/side-panel.png)

The panel takes the full application height and a fixed width.
There are three pre-defined widths available: **regular** (`390px`), **wide** (`500px`), and **extended** (responsive).

The extended variant adapts its width based on application breakpoints, providing more horizontal space
on larger viewports while maintaining the same behavior and interaction model as other side panels.

### When to use

- Use it to show detail information of a selected item/object from the main
  working area (e.g. of a list).
- Use it for navigation items such as links or menus.
- Use it for filter options to enable users to refine their search results.
- Use it for settings and preferences to allow users to customize their
  experience.
- Use it for help and support information.
- Use it for notifications to alert users about important updates, events or
  more.

### Best practices

- Don't use it for permanent information. The content should be changing based
  on the context.
- The content should be scrollable if it exceeds the height of the application
  window.

## Design ---

![Side panel elements](images/side-panel-elements.png)

1. **Title:** A descriptive title for the panel based on its content.
1. **Section header (optional):** Use it for breaking the panel into multiple
   distinct sections.
1. **Content body:** A container that allows to implement any kind of different
   content.
1. **Exit icon:** Button used to hide or collapse the side panel.

### Content

The side panel can contain any content based on the use case.
It is common to use it with [accordions](../layout-navigation/accordion.md)
and [tabs](../layout-navigation/tabs.md)
to section information without overwhelming users.

A special variation of the side panel allows for icons to represent the status
of the selection, remaining visible even in the collapsed state.
This is commonly used to represent data point states including event states, but
is not restricted to these cases.

![Side panel content](images/side-panel-content.png)

### Modes

The side panel can be either _closeable_ (the panel is completely hidden) or
_collapsible_ (still visible with summary information) according to the
application/project use-case.

- Use a _closeable_ side panel if the content has no direct relation to the
  items within the main content area. Closeable side panels are typically opened
  by selecting an entry within the horizontal navigation.
- Use a _collapsible_ side panel if the content changes based on the selection
  made within the main content area.

![Side panel collapsible](images/side-panel-expanded-collapsed.png)

A side panel can be configured to use either _over-mode_ or _scroll-mode_.
In _over-mode_, the panel overlaps the main content area, while in
_scroll-mode_, the panel pushes the main content area away.

![Side panel modes](images/side-panel-modes.png)

### Extended side panel

The extended side panel can be used as a responsive container when additional
space is required beyond standard panel widths.

![Side panelextended](images/side-panel-extended.png)

The extended side panel can remain alongside the main content, **overlay** it,
or be used to **navigate** to a dedicated page.

![Side panel behavior](images/side-panel-extended-behavior.png)

### Collapsible floating button

This is a variation of the collapsed state, specifically designed for smaller screens.

![Side panel floating button](images/side-panel-floating-button.png)

The floating button is restricted to the following configurations:

- The side panel by itself
- The side panel + [application header](../layout-navigation/application-header.md)

It should never be used in combination with the responsive behavior of the [vertical navigation](../layout-navigation/vertical-navigation.md).

If data point states are available (out of service, event active, etc),
a notification tag can be enabled to signal to the user that something requires attention.

![Side panel floating button notification](images/side-panel-floating-notification.png)

## Code ---

Use it together with `<si-accordion>` and `<si-collapsible-panel>` as shown in the example. If
the accordion behavior of having only one open panel is not desired, simply use
`<si-collapsible-panel>` without wrapping them in an `<si-accordion>`.

### Usage

Within a module

```ts
import { SiSidePanelModule } from '@siemens/element-ng/side-panel';
import { SiAccordionModule } from '@siemens/element-ng/accordion';

@NgModule({
  imports: [SiAccordionModule, SiSidePanelModule, ...]
})
```

or as a standalone component

```ts
import { SiSidePanelComponent, SiSidePanelContentComponent } from '@siemens/element-ng/side-panel';
import { SiAccordionComponent, SiCollapsiblePanelComponent } from '@siemens/element-ng/accordion';

@Component({
  imports: [
    SiSidePanelComponent,
    SiSidePanelContentComponent
    SiAccordionComponent,
    SiCollapsiblePanelComponent,
  ]
})
```

All content that should be shown in the side panel needs to be wrapped in a
`<si-side-panel-content>`.

The standard way to provide content for the side panel is by placing the
`<si-side-panel-content>` element directly inside the `<si-side-panel>`:

<si-docs-component example="si-side-panel/si-side-panel" height="500"></si-docs-component>

### Side panel with inner navigation

Use the `siSidePanelBackButton` directive to navigate from a detail view back to the
previous view within the side panel:

<si-docs-component example="si-side-panel/si-side-panel-inner-navigation" height="500"></si-docs-component>

### Flexible content injection via cdkPortal and SiSidePanelService

A more flexible way is to use the `cdkPortal` directive from the
[Angular CDK Portal](https://material.angular.io/cdk/portal/overview) combined with the
`SiSidePanelService` which allows to control the content of the side panel from anywhere
within the application:

<si-docs-component example="si-side-panel/si-side-panel-portal" height="500"></si-docs-component>

### Collapsible side panel with various options

The side panel supports a mode where it collapses into a vertical bar instead
of getting completely hidden. This mode can be enabled by setting `[collapsible]="true"`
as demonstrated in the example below. There are also many other options that can
be enabled on the `<si-side-panel-content>` like showing a search box, content
actions, or status indicators.

<si-docs-component example="si-side-panel/si-side-panel-collapsible" height="500"></si-docs-component>

[[ api('SiSidePanelComponent') ]]

[[ api('SiSidePanelContentComponent') ]]

[[ api('SiSidePanelService') ]]

[[ api_types() ]]
