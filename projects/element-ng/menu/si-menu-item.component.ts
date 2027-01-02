/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { CdkMenuItem, MENU_TRIGGER } from '@angular/cdk/menu';
import { Component, inject } from '@angular/core';
import { elementRight2 } from '@siemens/element-icons';
import { addIcons, SiIconComponent } from '@siemens/element-ng/icon';

import { SiMenuItemBase } from './si-menu-item-base.directive';

/**
 * Menu item for `si-menu` and `si-menu-bar`.
 *
 * Supports an optional secondary description via the `[siMenuItemDescription]`
 * content projection slot (not rendered inside horizontal menu bars).
 */
@Component({
  selector: 'si-menu-item, a[si-menu-item], button[si-menu-item]',
  imports: [SiIconComponent],
  templateUrl: './si-menu-item.component.html',
  styleUrl: './si-menu-item.component.scss',
  host: {
    '[class.active]': 'hasSubmenu && isExpanded'
  },
  hostDirectives: [
    {
      directive: CdkMenuItem,
      inputs: ['cdkMenuItemDisabled: disabled'],
      outputs: ['cdkMenuItemTriggered: triggered']
    }
  ]
})
export class SiMenuItemComponent extends SiMenuItemBase {
  private menuTrigger = inject(MENU_TRIGGER, { optional: true, self: true });
  protected readonly icons = addIcons({ elementRight2 });
  protected get hasSubmenu(): boolean {
    return !!this.menuTrigger?.menuTemplateRef;
  }

  protected get isExpanded(): boolean | undefined {
    return this.menuTrigger?.isOpen();
  }
}
