/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Link, SiLinkDirective } from '@siemens/element-ng/link';
import { SiTranslatePipe } from '@siemens/element-translate-ng/translate';

/**
 * @figmaMainComponentId 77:5681
 */
@Component({
  selector: 'si-footer',
  imports: [SiLinkDirective, SiTranslatePipe],
  templateUrl: './si-footer.component.html',
  styleUrl: './si-footer.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class SiFooterComponent {
  /**
   * Copyright of your application.
   */
  readonly copyright = input.required<string>();
  /**
   * List of additional links.
   */
  readonly links = input<Link[]>();
}
