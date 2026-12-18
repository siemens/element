/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { TestBed } from '@angular/core/testing';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';

import { MapService } from './map.service';

describe('Service: Map', () => {
  let mapService: MapService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [MapService]
    }).compileComponents();
    mapService = TestBed.inject(MapService);
  });

  it('should create the service', () => {
    expect(mapService).toBeTruthy();
  });

  it('should create feature from one point with necessary options', () => {
    const feature = mapService.createFeatures([
      {
        lat: 46.4375,
        lon: 18.3358,
        name: 'name3',
        description: '<h1>Rockabill View</h1>' + '<br>' + '<h2>Learn More</h2>',
        marker: {
          type: 'dot',
          color: 'red'
        },
        click: extraProperties => {
          alert(JSON.stringify(extraProperties));
        },
        extraProperties: {},
        group: 3
      }
    ]);
    const feat = feature[0];
    expect(feat.getGeometry()).toBeDefined();
    expect(feat.get('name')).toBeDefined();
    expect(feat.get('description')).toBeDefined();
    expect(feat.get('marker')).toBeDefined();
    expect(feat.get('group')).toBeDefined();
    expect(feat.get('click')).toBeDefined();
  });

  it('cluster layer should be initialized', () => {
    const feature = mapService.createFeatures([
      {
        lat: 50.4375,
        lon: 10.3358,
        name: 'name11',
        description: 'description text 1',
        click: extraProperties => {
          alert(JSON.stringify(extraProperties));
        },
        extraProperties: {},
        group: 1
      },
      {
        lat: 55.4375,
        lon: 15.3358,
        name: 'name22',
        description: 'description text 1',
        click: extraProperties => {
          alert(JSON.stringify(extraProperties));
        },
        extraProperties: {},
        group: 1
      },
      {
        lat: 46.4375,
        lon: 18.3358,
        name: 'name3',
        description: '<h1>Rockabill View</h1>' + '<br>' + '<h2>Learn More</h2>',
        click: extraProperties => {
          alert(JSON.stringify(extraProperties));
        },
        extraProperties: {},
        group: 3
      }
    ]);
    const clusterLayer = mapService.clusterLayer(feature, true, 40, true);
    expect(clusterLayer).toBeDefined();
    expect(clusterLayer.getSource).toBeDefined();
    expect(clusterLayer.getSource()).toBeDefined();
  });

  it('vector layer should be initialized', () => {
    const feature = mapService.createFeatures([
      {
        lat: 46.4375,
        lon: 18.3358,
        name: 'name3',
        description: '<h1>Rockabill View</h1>' + '<br>' + '<h2>Learn More</h2>',
        click: extraProperties => {
          alert(JSON.stringify(extraProperties));
        },
        extraProperties: {},
        group: 3
      }
    ]);
    mapService.setTheme(undefined);
    const vectorLayer = mapService.vectorLayer(feature, true);
    expect(vectorLayer).toBeDefined();
    expect(vectorLayer.get('source')).toBeDefined();
  });

  it('should not reuse cached cluster chart image when theme stroke color changes with static group colors', () => {
    const rootStyle = document.documentElement.style;
    const previousStrokeColor = rootStyle.getPropertyValue('--si-sys-color-background-1');
    const groupColors = { 1: 'red', 2: 'green' };
    const features = mapService.createFeatures([
      { lat: 50.4375, lon: 10.3358, name: 'point-1', description: 'desc-1', group: 1 },
      { lat: 50.4376, lon: 10.3359, name: 'point-2', description: 'desc-2', group: 2 }
    ]);
    const clusterFeature = new Feature({
      geometry: new Point([0, 0]),
      features
    });

    try {
      rootStyle.setProperty('--si-sys-color-background-1', '#ffffff');
      mapService.setTheme(groupColors);
      const lightImage = mapService.getClusterStyle(clusterFeature)[1].getImage()?.getImage(1);

      rootStyle.setProperty('--si-sys-color-background-1', '#121212');
      mapService.setTheme(groupColors);
      const darkImage = mapService.getClusterStyle(clusterFeature)[1].getImage()?.getImage(1);

      expect(lightImage).toBeDefined();
      expect(darkImage).toBeDefined();
      expect(darkImage).not.toBe(lightImage);
    } finally {
      if (previousStrokeColor) {
        rootStyle.setProperty('--si-sys-color-background-1', previousStrokeColor);
      } else {
        rootStyle.removeProperty('--si-sys-color-background-1');
      }
    }
  });

  it('should return fallback stroke style from getFeatureStyle when cluster has no sub-features', () => {
    mapService.setTheme(undefined);
    const emptyCluster = new Feature({
      geometry: new Point([0, 0]),
      features: []
    });

    const styles = mapService.getFeatureStyle(emptyCluster, true, []);

    expect(styles).toHaveLength(1);
    expect(styles[0].getStroke()).toBeDefined();
  });
});
