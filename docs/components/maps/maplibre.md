---
description: MapLibre renders interactive WebGL vector maps with Element control styles and theme-aware map styling.
---

# MapLibre

**MapLibre** is an open-source library for rendering interactive vector maps with WebGL.
Element supports Angular applications that use
[`@maplibre/ngx-maplibre-gl`](https://github.com/maplibre/ngx-maplibre-gl) with
control styles, a theme-aware map style, and translated control labels.

## Usage ---

MapLibre exposes its map, controls, sources, and layers as composable Angular components
and directives. Applications remain responsible for configuring and composing the map.

### When to use

- When direct access to MapLibre features, sources, and layers is required.
- When map controls and behavior need to be composed for a specific use case.
- When vector-map rendering and MapLibre's ecosystem are preferred.
- When 3D features such as pitched views, extruded buildings, or a globe are required.
- When the high-level [Element Maps](element-maps.md) component does not provide enough flexibility.

## Code ---

See the [ngx-maplibre-gl documentation](https://github.com/maplibre/ngx-maplibre-gl)
and the [MapLibre GL JS documentation](https://maplibre.org/maplibre-gl-js/docs/)
for the complete APIs and configuration options.

??? info "Required Packages"

    - [@maplibre/ngx-maplibre-gl](https://www.npmjs.com/package/@maplibre/ngx-maplibre-gl)
    - [maplibre-gl](https://www.npmjs.com/package/maplibre-gl)

```sh
npm install --save @siemens/element-ng @siemens/map-styles @siemens/element-translate-ng
npm install --save @maplibre/ngx-maplibre-gl maplibre-gl
```

### Configure the MapLibre worker

MapLibre GL JS 6 loads its web worker from a separate file. Add the worker and its
shared module to the application assets in `angular.json`:

```json
{
  "architect": {
    "build": {
      "options": {
        "assets": [
          {
            "glob": "maplibre-gl-{worker,shared}.mjs",
            "input": "node_modules/maplibre-gl/dist",
            "output": "/assets/maplibre/"
          }
        ]
      }
    }
  }
}
```

Register the worker in the application configuration before creating a map:

```ts
import { ApplicationConfig } from '@angular/core';
import { provideMaplibreWorker } from '@maplibre/ngx-maplibre-gl/config';

export const appConfig: ApplicationConfig = {
  providers: [provideMaplibreWorker('assets/maplibre/maplibre-gl-worker.mjs')]
};
```

### Apply Element control styles

Import the Element MapLibre stylesheet in the application's global stylesheet. It
provides the required MapLibre layout styles and applies Element styling to controls,
popovers, markers, and other map UI.

```scss
@use '@siemens/element-ng/maplibre/styles';
```

Use this stylesheet instead of importing `maplibre-gl/dist/maplibre-gl.css` separately.

### Apply the Element map style

`injectSiMapStyle()` creates a signal containing the Element MapLibre style. Pass a
MapTiler API key to the function and bind the signal value to the map's `mapStyle`
input. The style updates automatically when the Element theme changes.

The function must be called in an Angular injection context, such as a component field
initializer.

```ts
import { Component } from '@angular/core';
import { MapComponent } from '@maplibre/ngx-maplibre-gl';
import { injectSiMapStyle } from '@siemens/element-ng/maplibre';

@Component({
  selector: 'app-map',
  imports: [MapComponent],
  template: '<mgl-map class="h-100" [mapStyle]="mapStyle()" />'
})
export class AppMapComponent {
  protected readonly mapStyle = injectSiMapStyle('REPLACE_WITH_YOUR_MAPTILER_KEY');
}
```

### Apply translations

`injectSiMapTranslations()` creates a signal containing translated MapLibre locale
strings. It uses the configured Element translation service and updates when the active
language changes. Bind the signal value to the map's `locale` input:

```ts
import { Component } from '@angular/core';
import { MapComponent } from '@maplibre/ngx-maplibre-gl';
import { injectSiMapTranslations } from '@siemens/element-ng/maplibre';

@Component({
  selector: 'app-map',
  imports: [MapComponent],
  template: '<mgl-map class="h-100" [locale]="mapTranslations()" />'
})
export class AppMapComponent {
  protected readonly mapTranslations = injectSiMapTranslations();
}
```

### MapLibre example

The following example combines the Element map style and translations with MapLibre controls.

<si-docs-component example="maplibre/maplibre" height="580"></si-docs-component>

### Cluster example

The following example uses `SiClusterSourceComponent` to cluster GeoJSON points and
`SiStatusMarkerComponent` for unclustered markers. Cluster markers show the number of
contained points and their distribution by group or status.

Clicking a cluster frames all of its children and zooms in as far as possible while they stay
visible. The animation is skipped when `prefers-reduced-motion` is set. Zooming stops at
`clusterMaxZoom`, above which points are no longer clustered. Clusters whose children stay within
`clusterRadius` up to that zoom cannot be pulled apart, so they emit `clusterClick` and open the
projected popover instead. Set `zoomOnClick` to `false` to always open the popover, as the switch
in the example demonstrates.

<si-docs-component example="maplibre/maplibre-cluster" height="580"></si-docs-component>

### 3D buildings example

MapLibre GL renders maps with WebGL, so the camera can be pitched and vector-tile
buildings can be extruded into 3D.

The example pitches the map and adds a `fill-extrusion` layer on the OpenMapTiles
`building` source. Building height animates in between zoom 15 and 16 using the
`render_height` and `render_min_height` properties from the tiles.

<si-docs-component example="maplibre/maplibre-3d-buildings" height="580"></si-docs-component>

### Custom cluster popover

Use an `ng-template` with `siClusterPopoverTemplate` to customize the list of loaded
cluster features. This example displays each location's name, description, and status as a
selectable list item. Selecting a location updates the status above the map and logs the feature.

The popover handles loading and error states for both default and custom content. The "Load more"
button appears after the first batch is loaded. If a request fails, an alert appears at the end of
the list and the same button becomes "Retry", preserving focus and already loaded locations.
Retrying reloads only the failed batch.

The `pageSize` input controls how many locations are loaded initially and with each click.
Loaded locations stay visible while the next batch loads, with feature actions temporarily
disabled. New locations are appended to the list.

Both default and custom content scroll below the fixed header. The centered "Load more" button
sits at the end of the scrolling content and moves below newly appended locations. By default,
the close button receives initial focus. Focus stays on "Load more" while loading and after items are
appended, keeping the button visible. When all locations are loaded and the button disappears,
focus moves to the scrolling region, so pressing Enter again does not close the popover.

<si-docs-component example="maplibre/maplibre-cluster-custom-popover" height="580"></si-docs-component>

[[ api('SiClusterSourceComponent') ]]
[[ api('SiClusterPopoverComponent') ]]
[[ api('SiClusterPopoverTemplateDirective') ]]
