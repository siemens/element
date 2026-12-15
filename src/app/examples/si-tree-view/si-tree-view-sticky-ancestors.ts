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
                            { label: 'Temperature sensor', icon: 'element-plant', state: 'leaf' },
                            { label: 'Humidity sensor', icon: 'element-plant', state: 'leaf' },
                            { label: 'CO2 sensor', icon: 'element-plant', state: 'leaf' }
                          ]
                        },
                        { label: 'Room 202', icon: 'element-plant', state: 'leaf' },
                        { label: 'Room 203', icon: 'element-plant', state: 'leaf' }
                      ]
                    },
                    { label: 'West wing', icon: 'element-plant', state: 'leaf' }
                  ]
                }
              ]
            },
            { label: 'Floor 03', icon: 'element-plant', state: 'leaf' }
          ]
        },
        { label: 'Building B', icon: 'element-plant', state: 'leaf' }
      ]
    },
    {
      label: 'Campus South',
      icon: 'element-project',
      state: 'collapsed',
      children: [{ label: 'Building C', icon: 'element-plant', state: 'leaf' }]
    }
  ];
}
