---
description: An empty state replaces content when no data is available, for example after filtering.
---

# Empty state

Use the `si-empty-state` component in places where you would normally display
data, but there is none available. For example, in lists with filters/search when
no data is left after filtering. You can customize the icon and text to your needs.

## Design ---

![Empty state specification](images/empty-state-usage-construction.png)

An empty state component consists of the following elements:

1. **Icon**: The object icon associated with the current view.
1. **Title**: A short and concise title to describe the state. A simple wording
   should be used (e.g. `No devices`) and full sentences shall be avoided.
1. **Text**: A more detailed explanation of the state, outlining the reasoning
   for it and how a user can resolve it (_optional_).
1. **Actions**: Allows the user to take actions to resolve the issue (_optional_).

## Code ---

### Usage

```ts
import { SiEmptyStateComponent } from '@siemens/element-ng/empty-state';

@Component({
  imports: [SiEmptyStateComponent, ...]
})
```

<si-docs-component example="si-empty-state/si-empty-state" height="240"></si-docs-component>

### Responsive behavior

The responsive behavior can be adjusted to adapt the empty state to the available
container height. Use the playground settings to explore this behavior, toggle
actions, and resize the container.

Enable `responsiveMode` in a container with a defined height to progressively hide
the icon and then the description at fixed height breakpoints. These breakpoints
provide approximate layout tiers rather than measuring whether all supplied content
fits.

When `responsiveMode` is enabled, the heading and description are each limited to
one line and truncated with an ellipsis. Without responsive mode, text keeps its
normal wrapping behavior.

<si-docs-component example="si-empty-state/si-empty-state-playground" height="550"></si-docs-component>

[[ api('SiEmptyStateComponent') ]]

[[ api_types() ]]
