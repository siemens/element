/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, computed, input } from '@angular/core';
import { ExtendedStatusType } from '@siemens/element-ng/common';
import { SiTranslatePipe, TranslatableString } from '@siemens/element-translate-ng/translate';

/**
 * The system banner component displays a message with specific status as background.
 * Use this component for displaying system level messages on top of the page.
 *
 * @figmaMainComponentId 12844:41027
 */
@Component({
  selector: 'si-system-banner',
  imports: [SiTranslatePipe],
  templateUrl: './system-banner.component.html',
  styleUrl: './system-banner.component.scss',
  host: {
    '[class]': 'bannerClass()'
  }
})
export class SiSystemBannerComponent {
  /**
   * Status of the system banner.
   * Possible values are 'info', 'success', 'warning', 'caution', 'danger', 'critical'.
   *
   * @defaultValue 'info'
   */
  readonly status = input<ExtendedStatusType>('info');
  /**
   * Message to be displayed in the system banner.
   */
  readonly message = input<TranslatableString>();

  protected readonly bannerClass = computed(() => `banner-${this.status()}`);
}
