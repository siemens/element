/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component } from '@angular/core';
import { SiTreeViewComponent, TreeItem } from '@siemens/element-ng/tree-view';

@Component({
  selector: 'app-sample',
  imports: [SiTreeViewComponent],
  templateUrl: './si-tree-view-sticky-ancestors.html',
  host: { class: 'p-5' }
})
export class SampleComponent {
  readonly treeItems: TreeItem[] = [
    {
      label: 'Campus North',
      icon: 'element-project',
      state: 'expanded',
      children: [
        {
          label: 'Building A',
          icon: 'element-plant',
          state: 'expanded',
          children: [
            {
              label: 'Floor 02',
              icon: 'element-plant',
              state: 'expanded',
              children: [
                {
                  label: 'Zone C',
                  icon: 'element-plant',
                  state: 'expanded',
                  children: [
                    {
                      label: 'East wing',
                      icon: 'element-plant',
                      state: 'expanded',
                      children: [
                        {
                          label: 'Room 201',
                          icon: 'element-plant',
                          state: 'expanded',
                          children: [
                            {
                              label: 'HVAC system',
                              icon: 'element-plant',
                              state: 'expanded',
                              children: [
                                {
                                  label: 'Air handling unit 1',
                                  icon: 'element-plant',
                                  state: 'expanded',
                                  children: [
                                    {
                                      label: 'Temperature sensor',
                                      icon: 'element-plant',
                                      state: 'leaf'
                                    },
                                    {
                                      label: 'Humidity sensor',
                                      icon: 'element-plant',
                                      state: 'leaf'
                                    },
                                    { label: 'CO2 sensor', icon: 'element-plant', state: 'leaf' },
                                    {
                                      label: 'Pressure sensor',
                                      icon: 'element-plant',
                                      state: 'leaf'
                                    }
                                  ]
                                },
                                {
                                  label: 'Air handling unit 2',
                                  icon: 'element-plant',
                                  state: 'expanded',
                                  children: [
                                    { label: 'Supply fan', icon: 'element-plant', state: 'leaf' },
                                    {
                                      label: 'Return damper',
                                      icon: 'element-plant',
                                      state: 'leaf'
                                    },
                                    {
                                      label: 'Filter monitor',
                                      icon: 'element-plant',
                                      state: 'leaf'
                                    }
                                  ]
                                }
                              ]
                            },
                            {
                              label: 'Lighting system',
                              icon: 'element-plant',
                              state: 'expanded',
                              children: [
                                {
                                  label: 'Ceiling circuit 1',
                                  icon: 'element-plant',
                                  state: 'leaf'
                                },
                                {
                                  label: 'Ceiling circuit 2',
                                  icon: 'element-plant',
                                  state: 'leaf'
                                },
                                { label: 'Daylight sensor', icon: 'element-plant', state: 'leaf' }
                              ]
                            }
                          ]
                        },
                        {
                          label: 'Room 202',
                          icon: 'element-plant',
                          state: 'expanded',
                          children: [
                            { label: 'Thermostat', icon: 'element-plant', state: 'leaf' },
                            { label: 'Occupancy sensor', icon: 'element-plant', state: 'leaf' },
                            { label: 'Blind actuator', icon: 'element-plant', state: 'leaf' }
                          ]
                        },
                        { label: 'Room 203', icon: 'element-plant', state: 'leaf' }
                      ]
                    },
                    {
                      label: 'West wing',
                      icon: 'element-plant',
                      state: 'expanded',
                      children: [
                        {
                          label: 'Room 210',
                          icon: 'element-plant',
                          state: 'expanded',
                          children: [
                            { label: 'Temperature sensor', icon: 'element-plant', state: 'leaf' },
                            { label: 'Smoke detector', icon: 'element-plant', state: 'leaf' }
                          ]
                        },
                        { label: 'Room 211', icon: 'element-plant', state: 'leaf' }
                      ]
                    }
                  ]
                }
              ]
            },
            {
              label: 'Floor 03',
              icon: 'element-plant',
              state: 'expanded',
              children: [
                {
                  label: 'Zone A',
                  icon: 'element-plant',
                  state: 'expanded',
                  children: [
                    { label: 'Conference room 301', icon: 'element-plant', state: 'leaf' },
                    { label: 'Conference room 302', icon: 'element-plant', state: 'leaf' }
                  ]
                }
              ]
            }
          ]
        },
        {
          label: 'Building B',
          icon: 'element-plant',
          state: 'expanded',
          children: [
            {
              label: 'Floor 01',
              icon: 'element-plant',
              state: 'expanded',
              children: [
                { label: 'Lobby', icon: 'element-plant', state: 'leaf' },
                { label: 'Reception', icon: 'element-plant', state: 'leaf' },
                { label: 'Security desk', icon: 'element-plant', state: 'leaf' }
              ]
            }
          ]
        }
      ]
    },
    {
      label: 'Campus South',
      icon: 'element-project',
      state: 'expanded',
      children: [
        {
          label: 'Building C',
          icon: 'element-plant',
          state: 'expanded',
          children: [
            {
              label: 'Floor 01',
              icon: 'element-plant',
              state: 'expanded',
              children: [
                {
                  label: 'Lab wing',
                  icon: 'element-plant',
                  state: 'expanded',
                  children: [
                    { label: 'Cleanroom 101', icon: 'element-plant', state: 'leaf' },
                    { label: 'Cleanroom 102', icon: 'element-plant', state: 'leaf' },
                    { label: 'Cleanroom 103', icon: 'element-plant', state: 'leaf' }
                  ]
                }
              ]
            }
          ]
        },
        {
          label: 'Building D',
          icon: 'element-plant',
          state: 'collapsed',
          children: [{ label: 'Floor 01', icon: 'element-plant', state: 'leaf' }]
        }
      ]
    }
  ];
}
