/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  elementCircleFilled,
  elementNotChecked,
  elementOutOfService,
  elementStateExclamationMark,
  elementStateTick
} from '@siemens/element-icons';
import { addIcons, SiIconComponent } from '@siemens/element-ng/icon';
import { SiLoadingSpinnerComponent } from '@siemens/element-ng/loading-spinner';
import { SiTranslatePipe } from '@siemens/element-translate-ng/translate';

import { ResultDetailStep } from './si-result-details-list.datamodel';

/**
 * @figmaMainComponentId 60823:3570
 */
@Component({
  selector: 'si-result-details-list',
  imports: [SiLoadingSpinnerComponent, SiIconComponent, SiTranslatePipe],
  templateUrl: './si-result-details-list.component.html',
  styleUrl: './si-result-details-list.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class SiResultDetailsListComponent {
  /**
   * Array of steps to show in the list.
   *
   * @defaultValue []
   */
  readonly steps = input<ResultDetailStep[]>([]);

  /**
   * Orientation of the result steps.
   *
   * @defaultValue 'vertical'
   */
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');

  protected readonly icons = addIcons({
    elementCircleFilled,
    elementNotChecked,
    elementOutOfService,
    elementStateExclamationMark,
    elementStateTick
  });
}
