---
description: The icon component displays the Element icons.
---

# Icon

Icon component for using the Element icons.

See also the [icons chapter](../../fundamentals/icons.md) in the fundamentals.

## Code ---

### Usage

```ts
import { SiIconComponent } from '@siemens/element-ng/icon';

@Component({
  imports: [SiIconComponent, ...]
})
```

<si-docs-component example="si-icon/si-icon"></si-docs-component>

### Composite icons

Some symbols require overlapping of two icons. The example below shows how to
build event state icons.

<si-docs-component example="si-icon/si-icon-composite"></si-docs-component>

### Status icons

Severity symbols can be built with status icons.

<si-docs-component example="si-icon/si-status-icon"></si-docs-component>

[[ api('SiIconComponent') ]]

[[ api('SiStatusIconComponent') ]]

[[ api_types() ]]
