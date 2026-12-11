/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';
import { StatusType } from '@siemens/element-ng/common';
import { SiStatusIconComponent } from '@siemens/element-ng/icon';
import { Link, SiLinkDirective } from '@siemens/element-ng/link';
import { SiTranslatePipe, TranslatableString } from '@siemens/element-translate-ng/translate';

@Component({
  selector: 'si-inline-notification',
  imports: [SiLinkDirective, SiTranslatePipe, SiStatusIconComponent],
  templateUrl: './si-inline-notification.component.html',
  styleUrl: './si-inline-notification.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    role: 'alert',
    'aria-atomic': 'true',
    'aria-live': 'assertive',
    class: 'alert d-flex align-items-start flex-shrink-0',
    '[class]': 'severity() ? `alert-${severity()}` : ""',
    '[hidden]': '!severity()'
  }
})
export class SiInlineNotificationComponent {
  /**
   * Status of inline notification.
   */
  readonly severity = input.required<StatusType>();

  /**
   * Heading of the message.
   */
  readonly heading = input<TranslatableString>();

  /**
   * Main message of this inline notification.
   */
  readonly message = input.required<TranslatableString>();

  /**
   * Optional link action for inline notification events.
   */
  readonly action = input<Link>();

  /**
   * Params passed to the translation pipe
   *
   * @defaultValue
   * ```
   * {}
   * ```
   */
  readonly translationParams = input<{ [key: string]: any } | undefined>({});

  /**
   * Displays in embedded style, w/o radius and indicator bar
   *
   * @defaultValue false
   */
  readonly embedded = input(false, { transform: booleanAttribute });
}
