/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input
} from '@angular/core';
import { elementRight2 } from '@siemens/element-icons';
import { addIcons, SiIconComponent } from '@siemens/element-ng/icon';
import { Link, SiLinkDirective } from '@siemens/element-ng/link';
import { SiTranslatePipe } from '@siemens/element-translate-ng/translate';

import { SiWidgetBaseDirective } from '../si-widget-base.directive';

/**
 * The `<si-link-widget>` supports an easy composition of links and actions
 * with support for skeleton loading indicator.
 *
 * @figmaMainComponentId 43216:16123
 */
@Component({
  selector: 'si-link-widget',
  imports: [SiIconComponent, SiLinkDirective, SiTranslatePipe],
  templateUrl: './si-link-widget.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { class: 'si-link-widget' }
})
export class SiLinkWidgetComponent extends SiWidgetBaseDirective<Link[]> {
  /**
   * Option to enable trailing link arrow icons for each link.
   *
   * @defaultValue false
   */
  readonly showLinkIcons = input(false, { transform: booleanAttribute });
  /**
   * The number of skeleton progress indication rows.
   *
   * @defaultValue 3
   */
  readonly numberOfLinks = input(3);

  protected readonly ghosts = computed(() => new Array(this.numberOfLinks() ?? 3));

  protected readonly icons = addIcons({ elementRight2 });
}
