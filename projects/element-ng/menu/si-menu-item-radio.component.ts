/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { CdkMenuItemRadio, CdkMenuTrigger } from '@angular/cdk/menu';
import { Component, inject } from '@angular/core';
import { elementRecordFilled } from '@siemens/element-icons';
import { addIcons, SiIconComponent } from '@siemens/element-ng/icon';

import { SiMenuItemBase } from './si-menu-item-base.directive';

/**
 * Radio menu item for `si-menu`.
 *
 * Supports an optional secondary description via the `[siMenuItemDescription]`
 * content projection slot (not rendered inside horizontal menu bars).
 */
@Component({
  selector: 'si-menu-item-radio',
  imports: [SiIconComponent],
  templateUrl: './si-menu-item-radio.component.html',
  styleUrl: './si-menu-item.component.scss',
  hostDirectives: [
    {
      directive: CdkMenuItemRadio,
      inputs: ['cdkMenuItemChecked: checked', 'cdkMenuItemDisabled: disabled'],
      outputs: ['cdkMenuItemTriggered: triggered']
    },
    CdkMenuTrigger
  ]
})
export class SiMenuItemRadioComponent extends SiMenuItemBase {
  private cdkMenuItemRadio = inject(CdkMenuItemRadio);
  protected readonly icons = addIcons({ elementRecordFilled });
  protected get checked(): boolean {
    return this.cdkMenuItemRadio.checked;
  }
}
