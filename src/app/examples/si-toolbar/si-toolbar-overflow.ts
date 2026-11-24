/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Toolbar, ToolbarWidget } from '@angular/aria/toolbar';
import { CdkMenuTrigger } from '@angular/cdk/menu';
import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  Signal,
  signal,
  viewChild,
  viewChildren
} from '@angular/core';
import { form, FormField, max, min } from '@angular/forms/signals';
import {
  elementAlignHorizontalCenters,
  elementAlignLeft,
  elementAlignRight,
  elementAlignVerticalCenters,
  elementInkPen,
  elementLine,
  elementMove,
  elementOptions,
  elementRedo,
  elementText,
  elementUndo,
  elementZoomIn,
  elementZoomOut,
  elementZoomReset
} from '@siemens/element-icons';
import { provideSiFormFieldConfig, SiFormFieldComponent } from '@siemens/element-ng/form';
import { addIcons, SiIconComponent } from '@siemens/element-ng/icon';
import { SiMenuModule } from '@siemens/element-ng/menu';
import { ElementDimensions, SiResizeObserverDirective } from '@siemens/element-ng/resize-observer';
import { SiTooltipDirective } from '@siemens/element-ng/tooltip';
import { LOG_EVENT } from '@siemens/live-preview';

interface ToolbarAction {
  id: string;
  label: string;
  icon: string;
}

interface ToolbarSection {
  label: string;
  actions: ToolbarAction[];
}

@Component({
  selector: 'app-sample',
  imports: [
    CdkMenuTrigger,
    FormField,
    SiFormFieldComponent,
    SiIconComponent,
    SiMenuModule,
    SiResizeObserverDirective,
    SiTooltipDirective,
    Toolbar,
    ToolbarWidget
  ],
  templateUrl: './si-toolbar-overflow.html',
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
    elementOptions,
    elementRedo,
    elementText,
    elementUndo,
    elementZoomIn,
    elementZoomOut,
    elementZoomReset
  });

  /** Sections ordered by importance. Whole sections collapse one at a time from the last into the overflow menu. */
  readonly sections: ToolbarSection[] = [
    {
      label: 'Tools',
      actions: [
        { id: 'pen', label: 'Pen', icon: this.icons.elementInkPen },
        { id: 'move', label: 'Move', icon: this.icons.elementMove },
        { id: 'line', label: 'Line', icon: this.icons.elementLine },
        { id: 'text', label: 'Text', icon: this.icons.elementText }
      ]
    },
    {
      label: 'History',
      actions: [
        { id: 'undo', label: 'Undo', icon: this.icons.elementUndo },
        { id: 'redo', label: 'Redo', icon: this.icons.elementRedo }
      ]
    },
    {
      label: 'Alignment',
      actions: [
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
      ]
    },
    {
      label: 'Zoom',
      actions: [
        { id: 'zoom-in', label: 'Zoom in', icon: this.icons.elementZoomIn },
        { id: 'zoom-out', label: 'Zoom out', icon: this.icons.elementZoomOut },
        { id: 'zoom-reset', label: 'Reset zoom', icon: this.icons.elementZoomReset }
      ]
    }
  ];

  readonly workspaceWidth = signal(100);
  readonly workspaceWidthField = form(this.workspaceWidth, path => {
    min(path, 30);
    max(path, 100);
  });
  private readonly availableWidth = signal(0);
  private readonly sectionWidths = signal<number[]>([]);
  private readonly overflowWidth = signal(0);
  private readonly sectionGroups: Signal<readonly ElementRef<HTMLElement>[]> = viewChildren(
    'sectionGroup',
    { read: ElementRef }
  );
  private readonly overflowGroup: Signal<ElementRef<HTMLElement> | undefined> = viewChild(
    'overflowGroup',
    { read: ElementRef }
  );
  private lastHeight = 0;

  /** Splits the sections into visible toolbar groups and collapsed sections in the overflow menu. */
  readonly layout = computed(() => {
    const available = this.availableWidth();
    const widths = this.sectionWidths();
    if (!available || widths.length < this.sections.length) {
      return { visibleGroups: this.sections, overflowGroups: [] as ToolbarSection[] };
    }

    const totalWidth = widths.reduce((sum, width) => sum + width, 0);
    if (totalWidth <= available) {
      return { visibleGroups: this.sections, overflowGroups: [] as ToolbarSection[] };
    }

    // Reserve space for the single overflow menu group at the end of the toolbar.
    let remaining = available - this.overflowWidth();
    let visibleCount = 0;

    for (const width of widths) {
      if (width > remaining) {
        break;
      }
      remaining -= width;
      visibleCount++;
    }

    return {
      visibleGroups: this.sections.slice(0, visibleCount),
      overflowGroups: this.sections.slice(visibleCount)
    };
  });

  constructor() {
    afterRenderEffect(() => {
      if (!this.availableWidth()) {
        return;
      }
      const groups = this.sectionGroups();
      if (
        this.sectionWidths().length < this.sections.length &&
        groups.length === this.sections.length
      ) {
        const widths = groups.map(group =>
          Math.ceil(group.nativeElement.getBoundingClientRect().width)
        );
        if (widths.every(width => width > 0)) {
          this.sectionWidths.set(widths);
        }
        return;
      }

      const overflow = this.overflowGroup()?.nativeElement;
      // Prefer measuring when preceded by a visible group so the leading divider width is included.
      if (overflow && (groups.length > 0 || !this.overflowWidth())) {
        const width = Math.ceil(overflow.getBoundingClientRect().width);
        if (width > 0) {
          this.overflowWidth.set(width);
        }
      }
    });
  }

  onResize({ width, height }: ElementDimensions): void {
    this.availableWidth.set(width);
    // Re-measure when the toolbar height changes, e.g. due to root font size or density changes.
    if (this.lastHeight && height && this.lastHeight !== height) {
      this.sectionWidths.set([]);
      this.overflowWidth.set(0);
    }
    if (height) {
      this.lastHeight = height;
    }
  }

  runAction(action: ToolbarAction): void {
    this.logEvent(action.label);
  }
}
