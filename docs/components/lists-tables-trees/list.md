# List

Lists organize related content into rows that are easy to scan.

## Usage ---

Lists are designed to be flexible
and can be used with different styles depending on the context.
They can be **read-only** or **support interactions**.

- Use a **ghost** list when the items should blend into the surrounding
  content and stay lightweight.
- Use a **divider** list when the items need separation but the list
  should still feel quiet and compact.
- Use a **filled** list when the list should stand out as a distinct section or card.
- Use an **outline** list when you want a clear container around the items
  without the stronger weight of a filled surface.

![List](images/list.png)

### When to use

- When content needs to be shown as a repeatable, scannable row.

### Best practices

- For complex data, use a [table](../lists-tables-trees/overview.md) instead of a list.
- Keep structure consistent across all list items in the same list.

## Design ---

### Anatomy

**List items** are flexible building blocks that can support different content types.
The following example shows the most common layout.

![List item anatomy](images/list-item-anatomy.png)

> 1\. Indicator, 2. Timestamp, 3. Title, 4. Description, 5. Primary action, 6. Metadata, 7. Quick actions

The anatomy above is a default example, but every slot can be swapped for a different control depending on the interaction the list needs to support. For example:

- Add checkboxes to support multi-select and bulk actions,
  or radio buttons for single-select.
- Add a drag handle to support manual reordering.
- Replace the title text with an input to support inline editing.

![List item content](images/list-item-content.png)

List items can display a title alone or a title with a supporting description.

- **Title and description:** Always use `s-bold` for the title and `body` for the
  description to establish a clear visual hierarchy.
- **Title only:** Use `s-bold` by default for primary entities users scan, such as
  projects, people, or documents. Use `body` for simpler options or values, such as
  settings or filters.

### Indicator

The indicator can support icons, [circle status](../status-notifications/circle-status.md),
or an [avatar](../status-notifications/avatar.md), depending on the content needs.

![List item indicator](images/list-item-indicator.png)

Center-align the indicator when both conditions are met:

- The indicator is taller than the title slot.
- Additional text is present either above or below the title slot, but not both.

If text is present both above and below the title slot, keep the indicator title-aligned.

### Actions

The list item supports two distinct action slots:

The primary action is most directly tied to the item's purpose.
Works best as a single action, though it can hold more.

![List item action](images/list-item-primary-action.png)

Quick actions are usually for operations performed on the item itself, such as pinning, archiving, sharing, or deleting. Works best when several need to be exposed at once.

![List item quick actions](images/list-item-quick-actions.png)

Use a menu when there are more than three or four.

### Metadata

It is typically displayed as text-based informational attributes.
Icons may be added when they improve recognition.
[Badges](../status-notifications/badges.md) can be used for explicit states or applied labels that should stand out visually.

The metadata does not include an intrinsic overflow behavior.
How overflow is handled should change according to the layout constraints and information priorities.

![List item metadata](images/list-item-metadata.png)

## Code ---

### List styles

Use `.list` for a ghost list, `.list.list-divider` to separate items with dividers,
`.list.list-filled` to place items on a filled surface, or `.list.list-outline` to
place each item in an outlined container.

```html
<!-- Ghost -->
<ul class="list">
  <li class="list-item">...</li>
</ul>

<!-- Divider -->
<ul class="list list-divider">
  <li class="list-item">...</li>
</ul>

<!-- Filled -->
<ul class="list list-filled">
  <li class="list-item">...</li>
</ul>

<!-- Outline -->
<ul class="list list-outline">
  <li class="list-item">...</li>
</ul>
```

<si-docs-component example="list-item/list-variants" height="650"></si-docs-component>

### List item configurations

Add these optional slot classes to position content within a `.list-item`:

| Class                         | Purpose                                                                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `.list-item-check`            | Selection checkbox                                                                                                             |
| `.list-item-indicator`        | Leading icon, status, or avatar                                                                                                |
| `.list-item-timestamp`        | Timestamp above the title                                                                                                      |
| `.list-item-title`            | Item heading                                                                                                                   |
| `.list-item-primary-action`   | Primary action alongside the title                                                                                             |
| `.list-item-description`      | Supporting description below the title                                                                                         |
| `.list-item-metadata`         | Supplementary information below the description, such as workspace names, contributor counts, document links, or status badges |
| `.list-item-metadata-divider` | Small dot separator between items within `.list-item-metadata`                                                                 |
| `.list-item-quick-actions`    | Secondary actions below the item content                                                                                       |

By default, the indicator and selection checkbox are vertically centered alongside the title.
Add `.align-indicator-center` to `.list-item` to center both across the entire item instead.

```html
<li class="list-item align-indicator-center">
  <si-avatar class="list-item-indicator" />
  <h5 class="list-item-title">Scheduled Maintenance</h5>
  <p class="list-item-description">Annual condenser coil cleaning and refrigerant level check.</p>
</li>
```

Titles use semibold typography by default. Add `.si-body` to `.list-item-title` for a
regular-weight title.

```html
<li class="list-item">
  <span class="list-item-title si-body">Regular-weight title</span>
</li>
```

<si-docs-component example="list-item/list-item" height="400"></si-docs-component>

### Action list items

If the entire item is clickable, wrap the content inside a `<button>` or `<a>` element and apply the `.list-item-action` helper class for hover and focus styling.
Use `<a>` when the action navigates to another page or resource, and `<button>` when it triggers an in-page action.

The item should be placed inside a `<ul>` + `<li>` structure to preserve list semantics.

Use `aria-labelledby` and `aria-describedby` on the interactive element to provide a concise accessible name (the title) and description, instead of exposing all inner text as the accessible name.

<si-docs-component example="list-item/list-item-action" height="400"></si-docs-component>

### Unread state

Use the `.unread` class on `.list-item-title` to indicate unread items with a bold title and a dot indicator.

<si-docs-component example="list-item/list-item-unread" height="400"></si-docs-component>

### List in a card

A list item can be placed inside a [card](../layout-navigation/cards.md) or an `si-card` body using any of its styles.
Depending on the desired hierarchy, use dividers, ghost, or outline styles.
If you use the filled style, the list item simply inherits the same background as the card, so there is no visible distinction between the two surfaces.

Do not put a list inside `si-action-card`. Its host is a `<button>`.

```html
<div class="card">
  <div class="card-header">Header text</div>
  <ul class="list list-divider">
    <li class="list-item">An item</li>
    <li class="list-item">A second item</li>
  </ul>
</div>
```

### Migrating from the list group

The Bootstrap based list group (`.list-group`) is deprecated in favor of the list.
The list group is only a bordered container and has no notion of the list anatomy,
so migrating means restructuring the markup, it is not a plain class rename.

| Deprecated                          | Replacement                                                                                         |
| ----------------------------------- | --------------------------------------------------------------------------------------------------- |
| `.list-group`                       | `.list`, optionally with `.list-divider`, `.list-filled` or `.list-outline`                         |
| `.list-group-item`                  | `.list-item`. Keep the existing text. [Slot classes](#list-item-configurations) are optional        |
| `.list-group-item-action`           | `.list-item.list-item-action` on a `<button>` or `<a>`                                              |
| `.list-group-flush`                 | `.list.list-divider` to preserve dividers; otherwise `.list`, which has no outer border             |
| `.list-group-md`, `.list-group-lg`  | No replacement, the height of a list item follows its content                                       |
| `.list-group-horizontal*`           | No replacement, use flex or grid utilities                                                          |
| `.list-group-numbered`              | No replacement, use an ordered list with a custom counter because `.list-item` removes list markers |
| `.list-group-item-*` color variants | No replacement, use the background and text utilities, or an [indicator](#indicator)                |
| `.list-header`                      | No replacement, use a heading element                                                               |

Start with the structural migration below, then choose the list style according to the application context.

```html
<!-- Before -->
<ul class="list-group">
  <li class="list-group-item">Item</li>
</ul>

<!-- After -->
<ul class="list">
  <li class="list-item">Item</li>
</ul>
```

#### Choosing the right style

The new list does not have a default background.
When replacing `.list-group` with `.list`, change the style according to the context.

- If `.list-group` is placed in a side panel, card, or container with a `base-1` background,
  use `.list` for a ghost style or `.list.list-divider` for a divider style.
- If `.list-group` is placed directly on the application's bottom layer or on a `base-0`
  background, use `.list.list-outline` or `.list.list-filled`.
- A `.card` can provide a surface for a `.list.list-divider`, but choose the list style for
  the spacing, borders, and hierarchy required in its context.

![List group migration](images/list-group-migration.png)
