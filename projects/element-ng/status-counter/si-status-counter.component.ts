/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { booleanAttribute, Component, computed, input, numberAttribute } from '@angular/core';
import { SiIconComponent } from '@siemens/element-ng/icon';

/**
 * @figmaMainComponentId 8:1910
 */
@Component({
  selector: 'si-status-counter',
  imports: [SiIconComponent],
  templateUrl: './si-status-counter.component.html',
  styleUrl: './si-status-counter.component.scss'
})
export class SiStatusCounterComponent {
  /** Icon to display. */
  readonly icon = input.required<string>();
  /** Stacked icon to display. */
  readonly stackedIcon = input<string>();
  /**
   * Counter below the icon
   *
   * @defaultValue 0
   */
  readonly count = input(0, { transform: numberAttribute });
  /** Color of the icon */
  readonly color = input<string>();
  /**
   * Whether the icon is disabled.
   *
   * @defaultValue false
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly isDisabledOrCountZero = computed(() => !!this.disabled() || this.count() === 0);
}
