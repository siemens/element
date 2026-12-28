/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, input } from '@angular/core';
import { type StatusType } from '@siemens/element-ng/common';
import { SiIconComponent } from '@siemens/element-ng/icon';

/** Available badge background variants. */
export type BadgeType =
  | StatusType
  | 'default'
  | 'primary'
  | 'secondary'
  | 'inverse'
  | 'info-emphasis'
  | 'success-emphasis'
  | 'warning-emphasis'
  | 'danger-emphasis'
  | 'critical-emphasis'
  | 'caution-emphasis';

/**
 * @figmaMainComponentId 8:2047 Default
 * @figmaMainComponentId 18728:46386 With Icon
 */
@Component({
  selector: 'si-badge',
  imports: [SiIconComponent],
  template: `
    @let ico = icon();
    @if (ico) {
      <si-icon [class]="size() === 'small' ? 'icon-sm' : 'icon'" [icon]="ico" />
    }
    <span class="text-truncate"><ng-content /></span>
  `,
  host: {
    role: 'status',
    class: 'badge',
    '[class]': '"bg-" + type()',
    '[class.badge-sm]': 'size() === "small"'
  }
})
export class SiBadgeComponent {
  /**
   * Optional icon
   * @defaultValue ''
   */
  readonly icon = input<string>();
  /**
   * Badge display type.
   * @defaultValue 'default'
   */
  readonly type = input<BadgeType>('default');
  /**
   * Badge size.
   * @defaultValue 'regular'
   */
  readonly size = input<'regular' | 'small'>('regular');
}
