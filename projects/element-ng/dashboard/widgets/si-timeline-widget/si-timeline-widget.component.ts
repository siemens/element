/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { ChangeDetectionStrategy, Component, computed, input, OnChanges } from '@angular/core';
import { elementRight2 } from '@siemens/element-icons';
import { SiCardComponent } from '@siemens/element-ng/card';
import { AccentLineType, MenuItem as MenuItemLegacy } from '@siemens/element-ng/common';
import { ContentActionBarMainItem } from '@siemens/element-ng/content-action-bar';
import { addIcons, SiIconComponent } from '@siemens/element-ng/icon';
import { Link, SiLinkDirective } from '@siemens/element-ng/link';
import { MenuItem } from '@siemens/element-ng/menu';
import { SiTranslatePipe, TranslatableString } from '@siemens/element-translate-ng/translate';

import { SiWidgetBaseDirective } from '../si-widget-base.directive';
import { SiTimelineWidgetBodyComponent } from './si-timeline-widget-body.component';
import { SiTimelineWidgetItem } from './si-timeline-widget-item.component';

/**
 * @figmaMainComponentId 43216:16758
 */
@Component({
  selector: 'si-timeline-widget',
  imports: [
    SiLinkDirective,
    SiCardComponent,
    SiTimelineWidgetBodyComponent,
    SiTranslatePipe,
    SiIconComponent
  ],
  templateUrl: './si-timeline-widget.component.html',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class SiTimelineWidgetComponent
  extends SiWidgetBaseDirective<SiTimelineWidgetItem[]>
  implements OnChanges
{
  /**
   * Timeline widget header text.
   */
  readonly heading = input<TranslatableString>();
  /**
   * Input list of primary action items. Supports up to **4** actions and omits additional ones.
   *
   * @defaultValue []
   */
  readonly primaryActions = input<(MenuItemLegacy | ContentActionBarMainItem)[]>([]);
  /**
   * Input list of secondary action items.
   *
   * @defaultValue []
   */
  readonly secondaryActions = input<(MenuItemLegacy | MenuItem)[]>([]);
  /**
   * Link that leads the user to more information
   * or triggers and action. The `link.title` is displayed.
   * The title will be translated.
   */
  readonly link = input<Link>();

  /**
   * Number of skeleton progress indication items.
   *
   * @defaultValue 4
   */
  readonly numberOfItems = input(4);

  /**
   * Whether to show or hide the description row during skeleton progress indication.
   *
   * @defaultValue `true`
   */
  readonly showDescription = input(true);
  /**
   * Optional accent line
   */
  readonly accentLine = input<AccentLineType>();

  protected readonly accentClass = computed(() => {
    const accentLine = this.accentLine();
    return accentLine ? 'accent-' + accentLine : '';
  });

  protected readonly icons = addIcons({ elementRight2 });
}
