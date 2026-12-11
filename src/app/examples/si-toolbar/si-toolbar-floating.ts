/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Toolbar, ToolbarWidget } from '@angular/aria/toolbar';
import { NgTemplateOutlet, TitleCasePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import {
  elementAlignHorizontalCenters,
  elementAlignLeft,
  elementAlignRight,
  elementAlignVerticalCenters,
  elementInkPen,
  elementLine,
  elementMove,
  elementRedo,
  elementText,
  elementUndo
} from '@siemens/element-icons';
import { provideSiFormFieldConfig, SiFormFieldComponent } from '@siemens/element-ng/form';
import { addIcons, SiIconComponent } from '@siemens/element-ng/icon';
import { SiTooltipDirective } from '@siemens/element-ng/tooltip';
import { LOG_EVENT } from '@siemens/live-preview';

type ToolbarPlacement = 'top' | 'bottom' | 'start' | 'end';
type ToolbarAlignment = 'start' | 'center' | 'end';

@Component({
  selector: 'app-sample',
  imports: [
    FormField,
    NgTemplateOutlet,
    SiFormFieldComponent,
    SiIconComponent,
    SiTooltipDirective,
    TitleCasePipe,
    Toolbar,
    ToolbarWidget
  ],
  templateUrl: './si-toolbar-floating.html',
  styles: `
    .toolbar-workspace .toolbar {
      max-inline-size: none;
      max-block-size: none;
    }
  `,
  providers: [provideSiFormFieldConfig()],
  host: { class: 'si-layout-fixed-height gap-6 p-6' }
})
export class SampleComponent {
  readonly logEvent = inject(LOG_EVENT);
  readonly icons = addIcons({
    elementAlignHorizontalCenters,
    elementAlignLeft,
    elementAlignRight,
    elementAlignVerticalCenters,
    elementInkPen,
    elementLine,
    elementMove,
    elementRedo,
    elementText,
    elementUndo
  });

  readonly tools = [
    { id: 'pen', label: 'Pen', icon: this.icons.elementInkPen },
    { id: 'move', label: 'Move', icon: this.icons.elementMove },
    { id: 'line', label: 'Line', icon: this.icons.elementLine },
    { id: 'text', label: 'Text', icon: this.icons.elementText }
  ];
  readonly alignmentActions = [
    { id: 'align-left', label: 'Align left', icon: this.icons.elementAlignLeft },
    {
      id: 'align-vertical-centers',
      label: 'Align vertical centers',
      icon: this.icons.elementAlignVerticalCenters
    },
    {
      id: 'align-horizontal-centers',
      label: 'Align horizontal centers',
      icon: this.icons.elementAlignHorizontalCenters
    },
    { id: 'align-right', label: 'Align right', icon: this.icons.elementAlignRight }
  ];
  readonly activeTool = signal('move');

  readonly placements: ToolbarPlacement[] = ['start', 'end', 'top', 'bottom'];
  readonly placement = signal<ToolbarPlacement>('bottom');
  readonly alignments: ToolbarAlignment[] = ['start', 'center', 'end'];
  readonly alignment = signal<ToolbarAlignment>('center');
  readonly orientation = computed(() =>
    this.placement() === 'start' || this.placement() === 'end' ? 'vertical' : 'horizontal'
  );

  readonly multipleToolbars = signal(false);
  readonly multipleToolbarsField = form(this.multipleToolbars);

  selectTool(tool: string): void {
    this.activeTool.set(tool);
    this.logEvent(`Selected tool: ${tool}`);
  }
}
