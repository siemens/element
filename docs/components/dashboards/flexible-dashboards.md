# Flexible dashboard

**Flexible dashboards** are an extension of [static dashboards](./dashboard.md)
that allow users to customize the content according to their specific needs.

## Usage ---

Flexible dashboards offers a personalized experience by enabling users to tailor
the dashboards content itself.

Users can enter the edit mode to add, move and remove widgets, as well as
restoring the dashboard to its default settings.

![Flexible dashboard](images/flexible-dashboard.png)

### When to use

- Use it when there is a large amount of widgets that users can choose from.
- Use it if the application is used by a diverse group of users with different
  needs and goals.
- Use it if users may need to prioritize certain types of information over
  others based on their current tasks or goals.
- Be mindful about its use. Providing too many customization options can
  overwhelm users and make the dashboard more difficult to use.

## Design ---

### Default mode

In **default mode**, the dashboard displays a pre-defined set of widgets,
providing users with a view of the data and insights based on their chosen
configuration.

![Flexible dashboard default](images/flexible-dashboard-default.png)

> 1. Title (optional), 2. Dashboard options (optional), 3. Content area 4. Edit mode button

The _dashboard options_ area on top of the widgets can be used for actions such
as filtering, which affect the whole dashboard.

### Edit mode

In **edit mode**, users can customize the dashboard to fit their specific needs.
The _dashboard options_ area is replaced by _editing options_ that allow users
to add widgets and perform other actions.

When space is limited, all editing actions collapse together into the **More actions**
menu. The **Save** and **Cancel** buttons remain visible outside the menu.

![Flexible dashboard edit](images/flexible-dashboard-edit.png)

> 1. Title (optional), 2. Editing options (optional), 3. Content area, 4. Save and cancel button

#### Add widget

1. Select `Add widget` to open the widget library. On narrow layouts, open the
   **More actions** menu first.
1. Select the desired widget.
1. Click `Add`. The library will be closed and the new widget will be added at
   the bottom of the page.

![Flexible dashboard add](images/flexible-dashboard-add.png)

#### Resize

Users can use the resize handler at the bottom right corner and drag
horizontally to change the width, vertically to change the height, or diagonally
to change both dimensions. A light blue box appears to indicate the area a
widget will snap to, once the user releases the resize handle.

![Flexible dashboard resize](images/flexible-dashboard-resize.png)

#### Move

Users can select a widget within the content area and drag it to the desired
location. As with resizing, a light blue box appears to indicate where the
widget will be positioned upon letting it go.

![Flexible dashboard move](images/flexible-dashboard-move.png)

## Code ---

The flexible dashboards are based on [gridstack.js](http://gridstackjs.com).

See [README](https://github.com/siemens/element/blob/main/projects/dashboards-ng/README.md) for details
about including to your app.

<iframe class="component-preview" src="../../../dashboards-demo/#/dashboard" height="991px" width="100%" allowfullscreen="true"></iframe>

Direct <a href="../../../dashboards-demo/#/dashboard">Link</a> to dashboard demo.

[[ api('SiFlexibleDashboardComponent', package='@siemens/dashboards-ng', hide_implicitly_public=True) ]]

[[ api('SiGridComponent', package='@siemens/dashboards-ng') ]]

### Limit widget instances

Set `maxInstances` on a `Widget` descriptor to limit how many instances can be
added through the catalog. Omit it for unlimited instances, use a positive number
for a maximum, or set it to `0` to disable creation while keeping the widget
visible.

When a positive limit is reached, the catalog shows the widget as disabled with
a neutral, translatable **Added** badge. In multi-select mode, checkboxes
represent only widgets selected to add. Added widgets remain unchecked and
cannot be selected. Disabled widgets are skipped during keyboard navigation.
If a selected widget reaches its limit while the catalog is open, it is
deselected and cannot be added, even from its editor.

Use the optional translatable `badge` text to explain a consumer restriction,
for example by extending an existing widget descriptor:

```ts
const licensedWidget: Widget = {
  ...existingWidget,
  maxInstances: 0,
  badge: 'Requires license'
};
```

Consumer badges use the info style, and the built-in **Added** badge takes
precedence when a positive limit is reached. The flexible dashboard passes its
current grid instances to the catalog via `visibleWidgetInstances`. When using
the catalog standalone, bind `[visibleWidgetInstances]` to track existing
widgets; if omitted, it defaults to an empty list (`maxInstances: 0` still
disables creation).

These limits apply to the catalog only; programmatic `addWidgetInstance()` calls
are not restricted.

### Custom header

Like the [dashboard](dashboard.md#custom-header), the flexible dashboard supports a custom header,
e.g. with a description or page actions. Project it using the `header` attribute and follow the
[page header](../../fundamentals/layouts/header.md) guidelines. The custom header replaces the
`heading` in the dashboard view. While adding or editing widgets, the respective title is shown instead.

```html
<si-flexible-dashboard [dashboardId]="dashboardId" [widgetCatalog]="widgetCatalog">
  <div class="si-layout-header" header>
    <h2 class="si-layout-title si-layout-top-element">Dashboard</h2>
    <p class="si-layout-subtitle">Description</p>
  </div>
</si-flexible-dashboard>
```

### Dashboard notifications

Project
[`si-inline-notification`](../status-notifications/inline-notification.md) elements directly into
`<si-flexible-dashboard>`. Other elements are not accepted by this slot. Notifications are displayed
below the dashboard toolbar and above the widget grid. They stay pinned with the dashboard header
while the widget grid scrolls, and the region collapses completely when no notification is
projected.

Use this region for important, persistent states that affect the entire dashboard or multiple
widgets, such as outdated data or failed widget loading. Keep messages concise and avoid using the
region for routine or transient widget updates.

```html
<si-flexible-dashboard [dashboardId]="dashboardId" [widgetCatalog]="widgetCatalog">
  <si-inline-notification
    severity="warning"
    heading="Some data is outdated"
    message="The dashboard could not refresh all widgets."
  />
</si-flexible-dashboard>
```

### Persistence of dashboard configuration

[[ api_type('SiWidgetStorage', package='@siemens/dashboards-ng') ]]

[[ api('SiWidgetCatalogComponent', package='@siemens/dashboards-ng') ]]

[[ api('SiWidgetInstanceEditorDialogComponent', package='@siemens/dashboards-ng') ]]

### Widget renderer

The `SiWidgetRendererComponent` is a presentational (dumb) component that renders
a single widget instance from a `WidgetConfig`, without the surrounding dashboard
or grid infrastructure. It takes the exact `Widget` definition to render and
delegates the actual rendering to the widget host.

Use it to display an individual widget outside of a flexible dashboard, for example
in kiosk mode or within a custom layout such as a carousel. The component is a
self-contained widget cell that can be placed anywhere a single widget needs to be
shown.

It requires two inputs: the `widgetConfig` describing the widget instance to render
and the matching `widget` definition. The `widget` must match the config's `widgetId`.

```html
<!-- Render a single widget instance -->
<si-widget-renderer [widgetConfig]="widgetConfig" [widget]="widget" />
```

[[ api('SiWidgetRendererComponent', package='@siemens/dashboards-ng') ]]

### Security considerations

Widgets can be loaded via Module Federation, Native Federation or as web components from a URL.
The loaded code is executed in your application. Only register widget factories that point to trusted sources.

[[ api_types() ]]
