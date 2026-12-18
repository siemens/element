/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { ComponentRef, inputBinding, outputBinding } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideTranslateService } from '@ngx-translate/core';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import { Layer, Vector as VectorLayer } from 'ol/layer';
import RenderFeature from 'ol/render/Feature';
import { Cluster, Vector as VectorSource } from 'ol/source';
import { Stroke, Style } from 'ol/style';
import { userEvent } from 'vitest/browser';

import { MapPoint, SiMapComponent, SiMapPopoverComponent, SiMapTooltipComponent } from '.';
import { mockGeoJson } from '../../../../../src/app/mocks/geojson.mock';
import { mockPoints, singlePoint } from '../../../../../src/app/mocks/points.mock';
import { MapService } from './services/map.service';

vi.mock('ol-mapbox-style', () => ({
  apply: vi.fn((map, _) => Promise.resolve(map))
}));

const mockFeature = new Feature({
  geometry: new Point([4456989.943596791, 1369860.9690134972]),
  name: 'name',
  description: 'description'
});

describe('SiMapComponent', () => {
  let fixture: ComponentFixture<SiMapComponent>;
  let component: SiMapComponent;
  let componentRef: ComponentRef<SiMapComponent>;

  beforeAll(() => {
    // Define style variables from element.ts to prevent test failures
    document.documentElement.style.setProperty('--si-sys-color-background-information', '#0070F2');
    document.documentElement.style.setProperty('--si-sys-color-background-success', '#00A04B');
    document.documentElement.style.setProperty('--si-sys-color-background-warning', '#FF7F00');
    document.documentElement.style.setProperty('--si-sys-color-background-danger', '#D8371C');
    document.documentElement.style.setProperty('--si-sys-color-background-caution', '#FFD322');
    document.documentElement.style.setProperty('--si-sys-color-background-critical', '#B71E24');
    document.documentElement.style.setProperty('--si-sys-color-background-accent', '#0070F2');
    document.documentElement.style.setProperty('--si-sys-color-border-3', '#004987');
    document.documentElement.style.setProperty('--si-sys-color-background-1', '#FFFFFF');
    document.documentElement.style.setProperty('--si-sys-color-text-primary', '#1F2937');
    document.documentElement.style.setProperty('--si-sys-color-data-sequential-red-2', '#D8371C');
    document.documentElement.style.setProperty(
      '--si-sys-color-data-sequential-orange-4',
      '#FF7F00'
    );
    document.documentElement.style.setProperty('--si-sys-color-data-sequential-green-2', '#00A04B');
    document.documentElement.style.setProperty('--si-sys-color-data-categorical-1', '#007C7C');
    document.documentElement.style.setProperty('--si-sys-color-data-categorical-17', '#004A87');
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MapService, provideTranslateService()]
    });
    fixture = TestBed.createComponent(SiMapComponent);
    component = fixture.componentInstance;

    // gives the map a dimension, otherwise ol spams the log with warnings
    const host: HTMLElement = fixture.nativeElement;
    host.style.blockSize = '200px';
    host.style.inlineSize = '200px';

    componentRef = fixture.componentRef;
    componentRef.setInput('points', mockPoints);
    componentRef.setInput('geoJson', mockGeoJson);
    componentRef.setInput('cluster', true);
    componentRef.setInput('groupColors', { 1: 'red', 2: 'blue', 3: 'green' });
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create the component', () => {
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should define popup html and right overlay position when clustering is enabled', async () => {
    componentRef.setInput('displayTooltipOnHover', true);
    componentRef.setInput('cluster', true);
    component.isClicked = false;
    vi.spyOn(component, 'showTooltipContent');
    component.showTooltipContent(mockFeature);
    await fixture.whenStable();
    expect(component.showTooltipContent).toHaveBeenCalled();
    const tooltip = fixture.debugElement.query(By.directive(SiMapTooltipComponent));
    expect(tooltip.nativeElement.innerHTML).toContain('name');
    expect(component.tooltipOverlay.getPosition()).toEqual([4456989.943596791, 1369860.9690134972]);
  });

  it('should return correct features', () => {
    componentRef.setInput('displayTooltipOnHover', true);
    componentRef.setInput('cluster', false);
    component.isClicked = false;

    fixture.detectChanges();
    const feats = component.featureCallback(mockFeature);
    expect(feats).toBeDefined();
  });

  it('should zoom to features', () => {
    componentRef.setInput('cluster', true);

    const feats = [
      new Feature(new Point([1373214.9745276642, 5690661.889241241])),
      new Feature(new Point([1484534.4653209378, 5533397.832975035]))
    ];

    component.zoomToFeatures(feats, 7);
    expect(component.map?.getView().getMinZoom()).toBeDefined();
  });

  it('should open cluster with elements and zoom in when clicking to cluster', () => {
    componentRef.setInput('cluster', true);
    componentRef.setInput('markerAnimation', true);
    const spy = vi.fn();
    const popover = fixture.debugElement.query(
      By.directive(SiMapPopoverComponent)
    ).componentInstance;
    vi.spyOn(popover, 'render');
    fixture.detectChanges();
    const feature = new Feature(new Point([1373214.9745276642, 5690661.889241241]));
    feature.setProperties({
      name: 'name',
      description: 'description',
      click: (params: any) => {
        spy(params.buildingType);
      },
      extraProperties: { buildingType: 'office' }
    });
    component.featureClick(feature);
    expect(component.popoverOverlay.getPosition()).toEqual([1373214.9745276642, 5690661.889241241]);
    expect(popover.render).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith('office');
  });

  it('should add new cluster layer with features', () => {
    componentRef.setInput('cluster', true);
    component.init();
    fixture.detectChanges();
    component.refresh(mockPoints);
    let isAnimatedCluster = false;
    component.map?.getLayers().forEach(layer => {
      if (layer instanceof Layer && layer.getSource() instanceof Cluster) {
        isAnimatedCluster = true;
      }
    });
    expect(isAnimatedCluster).toBeTruthy();
  });

  it('should add new vector layer with features', () => {
    componentRef.setInput('cluster', false);
    component.init();
    component.refresh(mockPoints);
    let isVector = false;
    component.map?.getLayers().forEach(layer => {
      if (layer instanceof VectorLayer) {
        if (layer.getSource() instanceof VectorSource) {
          isVector = true;
        }
      }
    });
    expect(isVector).toBeTruthy();
  });

  it('#refresh() with empty array should remove all points', () => {
    componentRef.setInput('cluster', false);
    component.init();
    component.refresh([]);
    const vectorLayers = component
      .map!.getLayers()
      .getArray()
      .filter(layer => layer instanceof VectorLayer);
    const vectorSources = vectorLayers
      ?.map(layer => layer.getSource())
      .filter(source => source instanceof VectorSource);
    vectorSources?.forEach(source => expect(source.getFeatures()).toHaveLength(0));
  });

  it('should no display tooltip if feature is Clicked', () => {
    componentRef.setInput('displayTooltipOnHover', true);
    vi.spyOn(component, 'featureClick');
    fixture.detectChanges();
    component.select(singlePoint);
    expect(component.featureClick).toHaveBeenCalled();
    expect(component.tooltipOverlay.getPosition()).toBeUndefined();
    expect(component.popoverOverlay.getPosition()).toEqual([2041131.9192873053, 5850738.242670743]);
  });

  it('should display popover component on hover when hovered', () => {
    componentRef.setInput('displayTooltipOnHover', true);
    vi.spyOn(component, 'onFeatureHover');
    const event: any = {
      pixel: [320, 420]
    };
    fixture.detectChanges();
    component.onFeatureHover(event);
    expect(component.onFeatureHover).toHaveBeenCalled();
  });

  it('should emit clicked MapPoint', () => {
    const pointsSelectedSpy = vi.spyOn(component.pointsSelected, 'emit');
    fixture.detectChanges();
    component.select(singlePoint);
    expect(pointsSelectedSpy).toHaveBeenCalledWith([singlePoint]);
  });

  it('should display tooltip only on features of type Feature', () => {
    componentRef.setInput('displayTooltipOnHover', true);
    component.isClicked = false;
    componentRef.setInput('cluster', true);
    vi.spyOn(component, 'showTooltipContent');
    const tooltip = fixture.debugElement.query(
      By.directive(SiMapTooltipComponent)
    ).componentInstance;
    vi.spyOn(tooltip, 'setTooltip');
    const feat = new Feature({
      name: 'point',
      geometry: new Point([4456989.943596791, 1369860.9690134972])
    });
    const feats = [feat];
    fixture.detectChanges();
    component.displayTooltip(feats);

    expect(component.showTooltipContent).toHaveBeenCalled();
    expect(component.tooltipOverlay.getPosition()).toEqual([4456989.943596791, 1369860.9690134972]);
  });

  it('do not display tooltip if feature is type of RenderFeature', () => {
    componentRef.setInput('displayTooltipOnHover', true);
    component.isClicked = false;
    componentRef.setInput('cluster', true);
    vi.spyOn(component, 'showTooltipContent');
    fixture.detectChanges();
    const feat = new RenderFeature('Point', [0, 0], [0], 0, {}, 1);
    const feats = [feat];
    component.displayTooltip(feats);
    expect(component.tooltipOverlay.getPosition()).toBeUndefined();
  });

  it('if clicking outside the clusters and features should close the popup', () => {
    componentRef.setInput('displayTooltipOnHover', true);
    component.isClicked = false;
    componentRef.setInput('cluster', true);
    vi.spyOn(component, 'closePopup');
    vi.spyOn(component.pointsSelected, 'emit');
    const event: any = {
      pixel: [410, 255]
    };
    fixture.detectChanges();
    component.onClusterClick(event);
    expect(component.closePopup).toHaveBeenCalled();
    expect(component.pointsSelected.emit).toHaveBeenCalledWith([]);
    expect(component.popoverOverlay.getPosition()).toBeUndefined();
  });

  it('zoomCluster should zoom to clusters', () => {
    const feat = new Feature({
      geometry: new Point([4456989.943596791, 1369860.9690134972])
    });
    const feats = [feat];
    fixture.detectChanges();
    component.zoomCluster(feats);
    expect(component.map?.getView().calculateExtent(component.map.getSize())).toBeDefined();
  });

  it('update map style to light map on theme change', () => {
    componentRef.setInput('maptilerKey', 'asdfghjkl');
    const setMapStyleSpy = vi.spyOn(component, 'setMapStyle');
    component.onThemeSwitch(false);
    expect(setMapStyleSpy).toHaveBeenCalledWith(false, 'asdfghjkl');
  });

  it('update map style to dark map on theme change', () => {
    componentRef.setInput('maptilerKey', 'qwertyuiop');
    const setMapStyleSpy = vi.spyOn(component, 'setMapStyle');
    component.onThemeSwitch(true);
    expect(setMapStyleSpy).toHaveBeenCalledWith(true, 'qwertyuiop');
  });

  it('set tooltip offset and position', () => {
    const feat = [
      new Feature({
        geometry: new Point([4456989.943596791, 1369860.9690134972])
      })
    ];
    const setOffsetSpy = vi.spyOn(component.tooltipOverlay, 'setOffset');
    const setPositionSpy = vi.spyOn(component.tooltipOverlay, 'setPosition');
    component.showClusterTooltipContent(feat);
    expect(setOffsetSpy).toHaveBeenCalledWith([0, 20]);
    expect(setPositionSpy).toHaveBeenCalled();
  });

  describe('geoJson line selection with clustering', () => {
    const mapSize = 200;
    const center = mapSize / 2;
    const redRgba = [255, 0, 0, 255];

    const renderMap = (mapFixture: ComponentFixture<SiMapComponent>): void => {
      mapFixture.componentInstance.map?.updateSize();
      mapFixture.componentInstance.map?.renderSync();
    };

    const getGeoJsonPixel = (host: HTMLElement, x: number, y: number): number[] => {
      const viewport = host.querySelector<HTMLElement>('.ol-viewport');
      const canvas = host.querySelector<HTMLCanvasElement>('.vector-layer canvas');
      expect(viewport).not.toBeNull();
      expect(canvas).not.toBeNull();
      const ctx = canvas!.getContext('2d')!;
      const viewportRect = viewport!.getBoundingClientRect();
      const canvasRect = canvas!.getBoundingClientRect();
      const canvasX = Math.round(
        ((viewportRect.left + x - canvasRect.left) / canvasRect.width) * canvas!.width
      );
      const canvasY = Math.round(
        ((viewportRect.top + y - canvasRect.top) / canvasRect.height) * canvas!.height
      );
      return Array.from(ctx.getImageData(canvasX, canvasY, 1, 1).data);
    };

    const clickMapAt = async (
      mapFixture: ComponentFixture<SiMapComponent>,
      x: number,
      y: number
    ): Promise<void> => {
      const host: HTMLElement = mapFixture.nativeElement;
      const viewport = host.querySelector<HTMLElement>('.ol-viewport');
      expect(viewport).not.toBeNull();
      await userEvent.click(viewport!, { position: { x, y } });
      renderMap(mapFixture);
    };

    const createMap = async (options: {
      points: MapPoint[];
      geoJson?: Record<string, unknown>;
      styleFunction?: Style;
      onPointsSelected: (points: MapPoint[]) => void;
    }): Promise<{ fixture: ComponentFixture<SiMapComponent>; host: HTMLElement }> => {
      const bindings = [
        inputBinding('points', () => options.points),
        inputBinding('cluster', () => true),
        inputBinding('autoZoomClusterClick', () => true),
        outputBinding('pointsSelected', options.onPointsSelected)
      ];
      if (options.geoJson) {
        bindings.push(
          inputBinding('geoJson', () => options.geoJson),
          inputBinding('geoJsonProjection', () => 'EPSG:3857')
        );
      }
      if (options.styleFunction) {
        bindings.push(inputBinding('styleFunction', () => options.styleFunction));
      }

      const mapFixture = TestBed.createComponent(SiMapComponent, { bindings });
      const host: HTMLElement = mapFixture.nativeElement;
      host.style.blockSize = `${mapSize}px`;
      host.style.inlineSize = `${mapSize}px`;
      await mapFixture.whenStable();
      renderMap(mapFixture);
      return { fixture: mapFixture, host };
    };

    it('should keep geoJson lines visible and emit pointsSelected when clicked', async () => {
      const onPointsSelected = vi.fn();
      const { fixture: mapFixture, host } = await createMap({
        points: [
          { lat: 0, lon: -2, name: 'point-a', description: 'Point A' },
          { lat: 0, lon: 2, name: 'point-b', description: 'Point B' }
        ],
        geoJson: {
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              properties: { name: 'link-1' },
              geometry: {
                type: 'LineString',
                coordinates: [
                  [-2, 0],
                  [2, 0]
                ]
              }
            }
          ]
        },
        styleFunction: new Style({ stroke: new Stroke({ color: '#ff0000', width: 6 }) }),
        onPointsSelected
      });

      // Line is drawn through the center before clicking
      expect(getGeoJsonPixel(host, center, center)).toEqual(redRgba);

      // First click selects the line via pointsSelected without hiding it
      await clickMapAt(mapFixture, center, center);
      expect(onPointsSelected).toHaveBeenCalledWith([expect.objectContaining({ name: 'link-1' })]);
      expect(getGeoJsonPixel(host, center, center)).toEqual(redRgba);

      // Second click on the same line keeps it visible
      await clickMapAt(mapFixture, center, center);
      expect(getGeoJsonPixel(host, center, center)).toEqual(redRgba);
    });

    it('should still zoom into a clicked cluster on the points layer', async () => {
      const onPointsSelected = vi.fn();
      const { fixture: mapFixture } = await createMap({
        points: [
          { lat: 0, lon: -0.01, name: 'cluster-a', description: 'Cluster A' },
          { lat: 0, lon: 0.01, name: 'cluster-b', description: 'Cluster B' }
        ],
        onPointsSelected
      });

      const initialZoom = mapFixture.componentInstance.map!.getView().getZoom()!;

      await clickMapAt(mapFixture, center, center);

      expect(onPointsSelected).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ name: 'cluster-a' }),
          expect.objectContaining({ name: 'cluster-b' })
        ])
      );
      expect(mapFixture.componentInstance.map!.getView().getZoom()!).toBeGreaterThan(initialZoom);
    });
  });
});
