# Entity selection and assignment

**Entity selection and assignment** lets users pick entities from a set of available items and
assign them, optionally in a meaningful order, to a target entity.

## Usage ---

Users select one or more entities from an available list and assign them to a target. The assigned
items form a second list that can be reordered when sequence carries meaning, such as priority,
escalation, or display order.

The pattern is generic and applies to any domain entity—for example users in a group, devices on a
site, data points on a dashboard, recipients on an alarm route, or columns in a report.

![Entity selection and assignment](images/entity-selection-assignment.png)

It supports two core layouts and a responsive combination:

- **Side by side**: Shows available and assigned items next to each other with transfer and reorder
  buttons between them.
- **Picker**: Shows only the assigned items; an action opens a picker dialog or view to select from
  available items.
- **Responsive (recommended)**: Uses side by side when the container is wide enough and switches to
  the picker in narrow spaces.

### When to use

Use this pattern when:

- Users select several entities from a moderate set (roughly 5 to a few hundred items).
- The order of assigned entities matters.
- Users need to compare what is assigned with what remains available.
- Edits are reviewed and saved together.

Consider another component instead when:

- Only a single entity is selected: use a [select](../components/forms-inputs/select.md) or
  [radio buttons](../components/forms-inputs/radio.md).
- Only a few unordered entities are selected: use [checkboxes](../components/forms-inputs/checkbox.md)
  or a multi-select [select](../components/forms-inputs/select.md).
- Thousands of entities or multi-column filtering are needed: use a
  [table](../components/lists-tables-trees/overview.md) with row selection.
- Entities form a hierarchy (such as a site and building tree): use a
  [tree view](../components/lists-tables-trees/tree-view.md) with checkboxes.
- Users enter free-text tags: use [filtered search](../components/sorting-filtering/filtered-search.md)
  or [pills input](../components/forms-inputs/pills-input.md).

### Where to use

- **Full page**: Assignment is the primary task, such as managing group members or site devices.
- **Modal**: Quick editing from a list or table of targets without leaving the current view, using
  `Cancel` and `Save` in the [modal](../components/layout-navigation/modals.md) footer.
- **Wizard step**: Assigning entities as one step of creating a target, saved when the
  [wizard](../components/layout-navigation/wizard.md) finishes.
- **Side panel or narrow containers**: Use the responsive layout so the pattern switches to the
  picker inside narrow containers like a [side panel](../components/layout-navigation/side-panel.md).

### Best practices

- **Use domain-specific labels**: Name the target and item type in titles and actions (for example
  "All users", "Group members", "Add to group (2)") rather than generic terms like "Source",
  "Target", or bare "Add".
- **Offer reordering only when order matters**: Omit reorder controls when sequence has no meaning,
  and never allow reordering in the available list—keep it sorted (for example alphabetically).
- **Keep interactions accessible**: Treat drag & drop as a shortcut alongside buttons and keyboard
  commands, and give every icon-only button a tooltip and accessible label.
- **Select with the whole row**: Clicking anywhere on a row should toggle its selection; avoid
  transferring items on a single click or restricting selection to the checkbox alone.
- **Preserve selection during search**: Keep selected items that are hidden by a search filter and
  report them in the header count; disable reordering while a search is active.
- **Confirm picker selections explicitly**: Collect selections in the picker and apply them only
  when confirmed (`Add to {target} (n)`), with `Cancel` or `Back` discarding the picker selection.
- **Avoid stacked modals**: When the pattern is already inside a modal, switch that same modal
  between the assigned and available views in narrow layouts instead of opening a second modal.
- **Display concise row content**: Show the entity name and at most one secondary attribute (such
  as email, location, or ID) so rows stay scannable on two lines.
- **Guide empty states**: Explain why a list is empty and what the user can do next.

## Design ---

### Anatomy

![Entity selection and assignment anatomy](images/entity-selection-assignment-elements.png)

1. **List title**: Identifies each list in domain terms (for example "All users" and "Group
   members").
2. **Search**: A [search bar](../components/sorting-filtering/search-bar.md) that filters the list
   by entity name and key attributes.
3. **Header row**: A select-all checkbox, live item/selection count (such as "3 of 20 selected"),
   and contextual actions in narrow layouts.
4. **Options**: [List](../components/lists-tables-trees/list.md) items containing a checkbox,
   optional visual ([avatar](../components/status-notifications/avatar.md) or icon), entity name,
   one secondary attribute, and an explicit drag handle.
5. **Transfer actions**: Buttons between the lists to assign or remove selected (or all shown) items
   when side by side, or `Add {items}` and `Remove from {target} (n)` in the picker layout.
6. **Picker dialog or view**: Search bar, selectable available list, `Cancel` (or `Back` inside a
   modal), and `Add to {target} (n)`.
7. **Reorder actions**: Move selected assigned items up or down (and to the top or bottom in the
   side-by-side layout).
8. **Footer actions**: `Reset` and `Save` on standalone pages, `Cancel` and `Save` in a modal, or
   the final step in a wizard.

### Layouts

Choose the layout based on the container context:

![Entity selection and assignment layouts](images/entity-selection-assignment-layouts.png)

- **Responsive (recommended)**: Adapts automatically to the container width—side by side from the
  `md` breakpoint (`768 px`) upward, picker below `md`.
- **Side by side**: Best for wide desktop pages where users frequently transfer items in both
  directions and reorder the assigned list.
- **Picker**: Fits narrow containers and wizard steps where maintaining the assigned list is the
  main focus and available items are opened on demand.
- **In a modal**: Keeps editing in context from a table or overview page. Wide dialogs show both
  lists side by side; narrow dialogs switch between assigned and available lists in place.

| Layout           | Container width             | Best for                                                      | Trade-off                                                         |
| ---------------- | --------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------- |
| **Responsive**   | Switches at `md` (`768 px`) | Default for pages and containers of varying width.            | Both wide and narrow layouts must be maintained.                  |
| **Side by side** | `≥ 768 px` (`md` and up)    | Desktop pages with frequent two-way transfers and reordering. | Requires horizontal space for two lists and two button columns.   |
| **Picker**       | `< 768 px` or wizard steps  | Constrained spaces focused on the assigned list.              | Available items are visible only while the picker is open.        |
| **In a modal**   | Switches at `md` (`768 px`) | Editing an assignment without leaving the parent page.        | Narrow dialogs switch views in place rather than stacking modals. |

### Responsive behavior

- **Container-driven switching**: Base the layout switch on the container's `md` breakpoint
  (`768 px`, see [breakpoints](../fundamentals/layouts/breakpoints.md)) rather than only the
  viewport width, so modals, wizards, and side panels adapt to their actual space.
- **Wide containers (`≥ 768 px`)**: Display both lists side by side with transfer buttons between
  them and four reorder buttons (top, up, down, bottom) next to the assigned list.
- **Narrow containers (`< 768 px`)**: Display the assigned list with `Remove from {target} (n)` and
  up/down reorder buttons in the header row, and an `Add {items}` button above the list.
  - On pages and in wizards, `Add {items}` opens a scrollable picker dialog that expands full screen
    on smaller viewports (`modal-fullscreen-md-down`).
  - Inside a modal, `Add {items}` switches the same modal to the available list with `Back` and
    `Add to {target} (n)` in the footer.
- **State preservation**: Keep unsaved edits and selections in the assigned list when resizing
  across the breakpoint. If the picker is open when the container widens past `md`, close it and
  show both lists side by side.
- **Bounded scrolling**: Constrain the lists inside a fixed-height layout so only the list bodies
  scroll instead of creating nested page scrollbars.

### Behavior

#### Selection

Clicking or tapping anywhere on a row toggles selection; `Shift` + click selects a range. The
header checkbox toggles all currently shown items and enters an indeterminate state when only part
of the shown list is selected.

#### Transfer

Transferred items move to the destination list and are cleared from the source selection. Items
added via buttons append to the end of the assigned list; items dropped via drag & drop insert at
the drop position. Removed items return to the available list in its default sorted order.

#### Reorder

Reordering applies only to the assigned list. Multiple selected items move together as a block
while preserving their relative order. Reordering is disabled while a search filter is active so
items cannot move past hidden rows unpredictably.

#### Drag & drop

Follows the [drag & drop](drag-and-drop.md) pattern:

- Initiate dragging from the explicit drag handle so row clicks remain free for selection and touch
  scrolling stays unobstructed.
- Reordering uses the default CDK drag preview and placeholder; dragging an assigned item back over
  the available list highlights it as a static drop target (`.droppable-container`).
- Dragging is disabled in the assigned list while a search filter is active, and is omitted in the
  picker view where only one list is visible.

#### Search

Each list filters independently by name and secondary attribute. Selected items hidden by search
stay selected and are counted in the header (for example "2 of 6 selected, 1 hidden by search").

#### Picker

Opening `Add {items}` starts with an empty search and a clean selection. Selections are applied
only on `Add to {target} (n)`; choosing `Cancel`, `Back`, `Esc`, or the close button discards the
picker selection.

#### Feedback and saving

- Every transfer, reorder, save, and reset is announced to screen readers, and newly assigned items
  are scrolled into view.
- `Save` and `Reset` are enabled only when there are unsaved changes. In a modal, dismissing with
  `Cancel`, `Esc`, or the close button discards unsaved changes; consider adding a confirmation
  dialog for complex or high-stakes edits.

### Content guidelines

Follow Element's [UX writing](../fundamentals/ux-text-style-guide/index.md) guidelines and phrase
all titles, counts, and actions in the application's domain language:

- **List titles**: Name the entities, such as "All users" and "Group members" or "Available
  devices" and "Assigned devices".
- **Action buttons**: Combine verb, target, and count—for example "Add to group (3)" or "Remove
  from route (2)".
- **Status counts**: Reflect filtering and selection clearly—"20 users", "5 of 20 users",
  "3 of 20 selected", or "3 of 20 selected, 1 hidden by search".
- **Screen reader announcements**: State the subject and action—for example "2 users added to the
  group", not "Success".
- **Empty states**: Explain the current state and guide the next step—for example "No members yet.
  Add members to define who is notified when a fire alarm is raised."

| Target                      | Available items      | Order of assigned items           | Example actions                                           |
| --------------------------- | -------------------- | --------------------------------- | --------------------------------------------------------- |
| User group                  | Users                | Escalation or contact order       | Add members · Add to group (n) · Remove from group (n)    |
| Site or building            | Assets, devices      | Commissioning or inspection order | Add devices · Assign to site (n) · Unassign (n)           |
| Dashboard or trend view     | Data points, widgets | Display order                     | Add data points · Add to view (n) · Remove from view (n)  |
| Alarm or notification route | Recipients, groups   | Escalation order                  | Add recipients · Add to route (n) · Remove from route (n) |
| Table or report             | Columns, fields      | Column order                      | Add columns · Show (n) · Hide (n)                         |
| Maintenance plan            | Tasks, checklists    | Execution order                   | Add tasks · Add to plan (n) · Remove from plan (n)        |

### Accessibility

Keyboard navigation and ARIA semantics follow the W3C ARIA Authoring Practices Guide
[Listbox with Rearrangeable Options](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/)
pattern:

- Lists expose `role="listbox"` with `aria-multiselectable="true"`, options expose `aria-selected`,
  and unfiltered assigned lists provide `aria-posinset` and `aria-setsize`.
- Transfers, reordering, saves, and resets are announced through `LiveAnnouncer`, and header counts
  use `aria-live="polite"`.
- Avatars and drag handles are marked `aria-hidden="true"`; each option's accessible name is the
  entity name.
- Each listbox references visually hidden keyboard instructions via `aria-describedby`.
- Icon-only buttons include `aria-label`, `siTooltip`, and `aria-keyshortcuts`.
- After transferring or removing items, focus moves to a neighboring option in the source list (or
  to its search input when the list becomes empty). Returning from a picker restores focus to the
  trigger button.
- Interactive targets meet WCAG 2.2 AA minimums (at least 24 × 24 px): rows span the full width,
  and icon buttons and drag handles use 32 × 32 px (`btn-icon`).

#### Keyboard interaction

Each list is a single tab stop with roving focus so returning to a list focuses the last active
option.

| Keys                                | Action                                                        | Where                      |
| ----------------------------------- | ------------------------------------------------------------- | -------------------------- |
| `Tab` / `Shift + Tab`               | Moves focus between search, select-all, list, and actions     | Both                       |
| `↑` / `↓`, `Home` / `End`           | Moves focus between options                                   | Both                       |
| Printable characters                | Jumps to the next option starting with the typed text         | Both                       |
| `Space`                             | Selects or unselects the focused option                       | Both                       |
| `Shift + ↑` / `↓`                   | Moves focus and extends selection to the next/previous option | Both                       |
| `Ctrl`/`Cmd + Shift + Home` / `End` | Selects to the start or end of the shown list                 | Both                       |
| `Ctrl`/`Cmd + A`                    | Selects or unselects all shown options                        | Both                       |
| `Delete` / `Backspace`              | Removes the focused option or active selection                | Assigned                   |
| `Alt`/`Option + ↑` / `↓`            | Moves the focused option or selection up or down              | Assigned (when unfiltered) |
| `Alt`/`Option + Home` / `End`       | Moves the focused option or selection to the top or bottom    | Assigned (when unfiltered) |
| `Esc`                               | Closes the modal or picker dialog                             | Dialog                     |
| `Enter` / `Space` on a button       | Triggers the focused toolbar or footer action                 | Toolbars and footers       |

## Code ---

The examples demonstrate the pattern using user management (assigning users to a group) and combine
Element components with Angular ARIA and CDK primitives:

- **Element**: [List](../components/lists-tables-trees/list.md) (`.list.list-divider`,
  `.list-item.list-item-action.align-indicator-center`),
  [search bar](../components/sorting-filtering/search-bar.md),
  [avatar](../components/status-notifications/avatar.md),
  [empty state](../components/status-notifications/empty-state.md),
  [tooltip](../components/status-notifications/tooltip.md),
  [modals](../components/layout-navigation/modals.md) (`SiModalService`),
  [wizard](../components/layout-navigation/wizard.md), and
  [resize observer](../architecture/resize-observer.md) (`SiResponsiveContainerDirective`).
- **Angular**: `@angular/aria/listbox` (`Listbox`, `Option` with `multi` and
  `selectionMode="explicit"`), `@angular/cdk/drag-drop` (`CdkDropList`, `CdkDrag`,
  `CdkDragHandle`), `@angular/cdk/a11y` (`LiveAnnouncer`), and Signal Forms (`form`, `FormField`).

Each example template contains the complete list header and row markup so it can be copied
directly, while layout-independent state (`group-assignment.ts`, `user-list-state.ts`, and
`users.data.ts`) is shared alongside the examples.

To align the trailing drag handle across both the name and secondary line while keeping the
secondary line truncated before the action slot, add these two grid rules to the component styles:

```css
.list-item-description {
  grid-column: 3;
}

.list-item-description ~ .list-item-primary-action {
  grid-row: 2 / span 2;
}
```

### Responsive

Recommended default for pages. Uses `SiResponsiveContainerDirective` to switch at the `md`
container breakpoint (`!container.xs() && !container.sm()`), automatically closing the picker
dialog if the container widens past `md`.

<si-docs-component example="entity-selection-assignment/entity-selection-assignment-responsive" height="680"></si-docs-component>

### Side by side

Displays both connected `cdkDropList` lists permanently side by side with transfer buttons,
four-way reorder buttons, drag & drop, and `Reset` / `Save` actions.

<si-docs-component example="entity-selection-assignment/entity-selection-assignment-side-by-side" height="680"></si-docs-component>

### Picker in a wizard

Uses the picker layout inside a vertical `si-wizard` step where horizontal space is limited. Users
add members through a `SiModalService` dialog and save when completing the wizard.

<si-docs-component example="entity-selection-assignment/entity-selection-assignment-picker" height="680"></si-docs-component>

### In a modal

Runs the full responsive assignment flow inside a `modal-xl modal-dialog-scrollable` dialog. When
the modal body is narrower than `md`, `Add members` switches the same dialog to the available users
view with `Back` and `Add to group (n)` in the footer, avoiding a stacked modal.

<si-docs-component example="entity-selection-assignment/entity-selection-assignment-modal" height="680"></si-docs-component>
