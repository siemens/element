/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { CdkListbox, CdkOption, ListboxValueChangeEvent } from '@angular/cdk/listbox';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { SiTranslatePipe } from '@siemens/element-translate-ng/translate';

import { SiSelectOptionRowComponent } from '../select-option/si-select-option-row.component';
import { SiSelectGroupTemplateDirective } from '../si-select-group-template.directive';
import { SiSelectOptionRowTemplateDirective } from '../si-select-option-row-template.directive';
import { SiSelectListBase } from './si-select-list.base';

@Component({
  selector: 'si-select-list',
  imports: [
    CommonModule,
    CdkListbox,
    SiTranslatePipe,
    CdkOption,
    SiSelectOptionRowTemplateDirective,
    SiSelectGroupTemplateDirective,
    SiSelectOptionRowComponent
  ],
  templateUrl: './si-select-list.component.html'
})
export class SiSelectListComponent<T> extends SiSelectListBase<T> {
  protected listBoxValueChange(changeEvent: ListboxValueChangeEvent<T>): void {
    this.selectionStrategy.updateFromUser(changeEvent.value.slice());
  }
}
