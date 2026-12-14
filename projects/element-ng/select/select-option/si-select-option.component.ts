/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { NgTemplateOutlet } from '@angular/common';
import { Component, input, TemplateRef } from '@angular/core';
import { SiIconComponent } from '@siemens/element-ng/icon';
import { SiTranslatePipe } from '@siemens/element-translate-ng/translate';

import { SiSelectOptionTemplateDirective } from '../si-select-option-template.directive';
import { SelectOption } from '../si-select.types';

@Component({
  selector: 'si-select-option',
  imports: [NgTemplateOutlet, SiIconComponent, SiTranslatePipe, SiSelectOptionTemplateDirective],
  templateUrl: './si-select-option.component.html',
  styles: `
    :host-context(.btn.disabled) .icon-stack,
    :host-context(.form-control.disabled) .icon-stack {
      color: var(--si-sys-color-text-primary);
      opacity: var(--si-sys-color-effects-disable-opacity);
    }
  `,
  host: {
    class: 'd-flex align-items-center overflow-hidden'
  }
})
export class SiSelectOptionComponent {
  /**
   * Option to render.
   */
  readonly option = input.required<SelectOption<unknown>>();
  /**
   * Custom template for rendering the option.
   */
  readonly optionTemplate = input<TemplateRef<unknown>>();
}
