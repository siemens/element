/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { FocusKeyManager } from '@angular/cdk/a11y';
import { CdkMenuTrigger } from '@angular/cdk/menu';
import { DomPortal } from '@angular/cdk/portal';
import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  contentChildren,
  ElementRef,
  effect,
  inject,
  INJECTOR,
  input,
  signal,
  untracked,
  viewChild
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { elementOptions } from '@siemens/element-icons';
import { isRTL } from '@siemens/element-ng/common';
import { addIcons, SiIconComponent } from '@siemens/element-ng/icon';
import { SiMenuDirective, SiMenuItemComponent } from '@siemens/element-ng/menu';
import { SiResizeObserverModule } from '@siemens/element-ng/resize-observer';

import { SiTabBadgeComponent } from './si-tab-badge.component';
import { SiTabBaseDirective } from './si-tab-base.directive';
import { SiTabLinkComponent } from './si-tab-link.component';
import { SiTabComponent } from './si-tab.component';
import { SI_TABSET } from './si-tabs-tokens';

/**
 * A component to group multiple tabs together.
 * Can either be used with {@link SiTabLinkComponent} or {@link SiTabComponent} components.
 *
 * @figmaMainComponentId 52006:74617
 */
@Component({
  selector: 'si-tabset',
  imports: [
    SiMenuDirective,
    SiMenuItemComponent,
    CdkMenuTrigger,
    NgTemplateOutlet,
    SiResizeObserverModule,
    RouterLink,
    SiTabBadgeComponent,
    SiIconComponent
  ],
  templateUrl: './si-tabset.component.html',
  styleUrl: './si-tabset.component.scss',
  providers: [
    {
      provide: SI_TABSET,
      useExisting: SiTabsetComponent
    }
  ]
})
export class SiTabsetComponent {
  /**
   * When set, the overflowing content inside the tab will automatically scroll
   * @defaultValue false
   **/
  readonly contentOverflowAuto = input(false, { transform: booleanAttribute });

  protected readonly icons = addIcons({ elementOptions });

  private readonly contentNode = viewChild.required('contentNode');
  /**
   * A `DomPortal` wrapping the tab panel container. Used by {@link SiTabPortalComponent}
   * to render the active tab's content at a remote location in the DOM.
   *
   * @internal
   */
  readonly contentPortal = computed(() => new DomPortal(this.contentNode()));

  /** @internal */
  readonly activeTab = computed(() => this.tabPanels().find(tab => tab.active()));

  /** @internal */
  readonly tabPanels = contentChildren(SiTabBaseDirective);

  /** @internal */
  focusKeyManager = new FocusKeyManager(this.tabPanels, inject(INJECTOR))
    .withHorizontalOrientation(isRTL() ? 'rtl' : 'ltr')
    .withHomeAndEnd()
    .withWrap(true);

  /** @internal */
  protected readonly showMenuButton = signal(false);
  private readonly menuButton = viewChild<ElementRef<HTMLButtonElement>>('menuButton');

  protected tabIsLink(tab: unknown): tab is SiTabLinkComponent {
    return tab instanceof SiTabLinkComponent;
  }

  constructor() {
    // Per the ARIA tabs pattern, at least one tab should be active. If the app
    // does not provide an active tab, activate the first non-disabled content
    // tab so the tablist stays keyboard reachable.
    // Link tabs are activated by the router; selecting one here would navigate.
    effect(() => {
      const hasActiveTab = !!this.activeTab();
      untracked(() => {
        if (hasActiveTab) {
          return;
        }
        const tabToActivate = this.tabPanels().find(tab => {
          if (!(tab instanceof SiTabComponent) || tab.disabledTab()) {
            return false;
          }
          return tab.canActivate()?.() ?? true;
        });
        tabToActivate?.selectTab();
      });
    });

    effect(() => {
      if (this.showMenuButton() && this.activeTab()) {
        // wait for menu button to render on DOM
        setTimeout(() => {
          this.activeTab()?.scrollTabIntoView();
        });
      }
    });
  }

  /** @internal */
  removedTabByUser(index: number, active?: boolean): void {
    // The tab was already removed from the tabPanels list when this function is called.
    // We need to:
    // - focus another tab if the closed one was focused
    // - activate another tab if the closed one was active
    // If the closed tab was not focussed, there is no need to restore the focus as it could only be closed by mouse.
    for (let i = 0; i < this.tabPanels().length; i++) {
      // Get the actual index using modulo to wrap around
      const checkIndex = (index + i) % this.tabPanels().length;
      const checkTab = this.tabPanels()[checkIndex];
      if (!checkTab.disabledTab()) {
        if (this.focusKeyManager.activeItemIndex === index) {
          this.focusKeyManager.setActiveItem(checkIndex);
        }
        if (active) {
          checkTab.selectTab(true);
        }
        return;
      }
    }
  }

  protected resizeContainer(width: number, scrollWidth: number): void {
    const totalWidth = width + (this.menuButton()?.nativeElement.offsetWidth ?? 0);
    this.showMenuButton.set(scrollWidth > totalWidth);
  }

  protected keydown(event: KeyboardEvent): void {
    this.focusKeyManager.onKeydown(event);
  }
}
