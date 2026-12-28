/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { CdkListbox, CdkOption, ListboxValueChangeEvent } from '@angular/cdk/listbox';
import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, viewChild } from '@angular/core';
import { SiTranslatePipe } from '@siemens/element-translate-ng/translate';

import { SiSelectOptionRowComponent } from '../select-option/si-select-option-row.component';
import { SiSelectGroupTemplateDirective } from '../si-select-group-template.directive';
import { SiSelectOptionRowTemplateDirective } from '../si-select-option-row-template.directive';
import { SiSelectListBase } from './si-select-list.base';

/**
 * @figmaMainComponentId 51948:106152
 */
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
export class SiSelectListComponent<T> extends SiSelectListBase<T> implements OnInit {
  private readonly listbox = viewChild.required<CdkListbox, ElementRef<HTMLUListElement>>(
    CdkListbox,
    {
      read: ElementRef
    }
  );

  ngOnInit(): void {
    setTimeout(() => this.listbox().nativeElement.focus());
  }

  protected listBoxValueChange(changeEvent: ListboxValueChangeEvent<T>): void {
    this.selectionStrategy.updateFromUser(changeEvent.value.slice());
  }
}
