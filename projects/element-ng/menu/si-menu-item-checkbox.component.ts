/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { CDK_MENU, CdkMenuItemCheckbox, CdkMenuTrigger } from '@angular/cdk/menu';
import { Component, inject } from '@angular/core';
import { elementOk } from '@siemens/element-icons';
import { addIcons, SiIconComponent } from '@siemens/element-ng/icon';

import { SiMenuItemBase } from './si-menu-item-base.directive';

/**
 * Checkable menu item for `si-menu` and `si-menu-bar`.
 *
 * Supports an optional secondary description via the `[siMenuItemDescription]`
 * content projection slot (not rendered inside horizontal menu bars).
 */
@Component({
  selector: 'si-menu-item-checkbox, button[si-menu-item-checkbox]',
  imports: [SiIconComponent],
  templateUrl: './si-menu-item-checkbox.component.html',
  styleUrl: './si-menu-item.component.scss',
  hostDirectives: [
    {
      directive: CdkMenuItemCheckbox,
      inputs: ['cdkMenuItemChecked: checked', 'cdkMenuItemDisabled: disabled'],
      outputs: ['cdkMenuItemTriggered: triggered']
    },
    CdkMenuTrigger
  ]
})
export class SiMenuItemCheckboxComponent extends SiMenuItemBase {
  private cdkMenuItemCheckbox = inject(CdkMenuItemCheckbox);
  protected readonly icons = addIcons({ elementOk });
  protected readonly hideCheckmark = inject(CDK_MENU).orientation === 'horizontal';

  protected get checked(): boolean {
    return this.cdkMenuItemCheckbox.checked;
  }
}
