/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { CdkMenuTrigger } from '@angular/cdk/menu';
import { booleanAttribute, ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { elementLeft4, elementOptionsVertical, elementRight4 } from '@siemens/element-icons';
import { MenuItem as MenuItemLegacy } from '@siemens/element-ng/common';
import { addIcons, SiIconComponent } from '@siemens/element-ng/icon';
import { MenuItem, SiMenuFactoryComponent } from '@siemens/element-ng/menu';
import { SiTranslatePipe, t } from '@siemens/element-translate-ng/translate';

/**
 * @figmaMainComponentId 151:10614
 */
@Component({
  selector: 'si-electron-titlebar',
  imports: [CdkMenuTrigger, SiMenuFactoryComponent, SiIconComponent, SiTranslatePipe],
  templateUrl: './si-electron-titlebar.component.html',
  styleUrl: './si-electron-titlebar.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class SiElectrontitlebarComponent {
  /**
   * Title of your application
   */
  readonly appTitle = input.required<string>();

  /**
   * Defines if the application can go back or not
   *
   * @defaultValue false
   */
  readonly canGoBack = input(false, { transform: booleanAttribute });

  /**
   * Defines if the application can go forward or not
   *
   * @defaultValue false
   */
  readonly canGoForward = input(false, { transform: booleanAttribute });

  /**
   * Defines if the application is focused or not
   *
   * @defaultValue true
   */
  readonly hasFocus = input(true, { transform: booleanAttribute });

  /**
   * List of menu items for the dropdown
   * In this dropdown should the zoom functionality as well as the refresh function be provided
   *
   * @defaultValue []
   */
  readonly menuItems = input<(MenuItemLegacy | MenuItem)[]>([]);

  /**
   * Browsing forward function
   */
  readonly forward = output<void>();

  /**
   * Browsing back function
   */
  readonly back = output<void>();

  /**
   * Aria Label for Forward Button
   *
   * @defaultValue
   * ```
   * t(() => $localize`:@@SI_ELECTRON_TITLEBAR.FORWARD:Forward`)
   * ```
   */
  readonly ariaLabelForward = input(t(() => $localize`:@@SI_ELECTRON_TITLEBAR.FORWARD:Forward`));

  /**
   * Aria Label for Back Button
   *
   * @defaultValue
   * ```
   * t(() => $localize`:@@SI_ELECTRON_TITLEBAR.BACK:Back`)
   * ```
   */
  readonly ariaLabelBack = input(t(() => $localize`:@@SI_ELECTRON_TITLEBAR.BACK:Back`));

  /**
   * Aria Label for Menu Button
   *
   * @defaultValue
   * ```
   * t(() => $localize`:@@SI_ELECTRON_TITLEBAR.MENU:Show actions`)
   * ```
   */
  readonly ariaLabelMenu = input(t(() => $localize`:@@SI_ELECTRON_TITLEBAR.MENU:Show actions`));

  protected readonly icons = addIcons({ elementLeft4, elementRight4, elementOptionsVertical });
}
