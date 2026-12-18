/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { CdkMenu, CdkTargetMenuAim } from '@angular/cdk/menu';
import { Directive } from '@angular/core';

/**
 * @figmaMainComponentId 51928:87231
 */
@Directive({
  // violating eslint rule, to a have clean API
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: 'si-menu',
  host: {
    class: 'd-block dropdown-menu position-static'
  },
  hostDirectives: [CdkMenu, CdkTargetMenuAim]
})
export class SiMenuDirective {}
