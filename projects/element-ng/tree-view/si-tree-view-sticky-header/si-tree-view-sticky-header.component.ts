/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { CdkMenuTrigger } from '@angular/cdk/menu';
import { Component, computed, effect, ElementRef, inject, viewChild } from '@angular/core';
import { elementRight2 } from '@siemens/element-icons';
import { addIcons, SiIconComponent } from '@siemens/element-ng/icon';
import { SiMenuDirective, SiMenuItemComponent } from '@siemens/element-ng/menu';
import { SiTooltipOverflowDirective } from '@siemens/element-ng/tooltip';
import { SiTranslatePipe, t } from '@siemens/element-translate-ng/translate';

import { TreeItem } from '../si-tree-view.model';
import { SI_TREE_VIEW } from '../si-tree-view.token';
import { SiTreeViewStickyHeaderService } from './si-tree-view-sticky-header.service';

/**
 * Internal sticky header of the `SiTreeViewComponent`.
 * Displays the pinned root ancestor and, when scrolled deeper, a compact breadcrumb row
 * with an overflow menu for hidden intermediate ancestors.
 *
 * @internal
 */
@Component({
  selector: 'si-tree-view-sticky-header',
  imports: [
    CdkMenuTrigger,
    SiIconComponent,
    SiMenuDirective,
    SiMenuItemComponent,
    SiTooltipOverflowDirective,
    SiTranslatePipe
  ],
  templateUrl: './si-tree-view-sticky-header.component.html',
  styleUrl: './si-tree-view-sticky-header.component.scss',
  providers: [SiTreeViewStickyHeaderService],
  host: {
    '[style.margin-inline-end.px]': 'stickyHeaderService.scrollbarWidth()'
  }
})
export class SiTreeViewStickyHeaderComponent {
  private readonly treeView = inject(SI_TREE_VIEW);
  protected readonly stickyHeaderService = inject(SiTreeViewStickyHeaderService);

  protected readonly ariaLabel = this.treeView.stickyAncestorsAriaLabel;
  protected readonly enableIcon = this.treeView.enableIcon;
  protected readonly icons = addIcons({ elementRight2 });
  protected readonly hiddenItemsLabel = t(
    () => $localize`:@@SI_TREE_VIEW.HIDDEN_ANCESTORS:Hidden ancestor levels`
  );

  private readonly ancestors = this.stickyHeaderService.ancestors;
  protected readonly rootAncestor = computed(() => this.ancestors()[0]);
  protected readonly showRootIcon = computed(
    () => this.enableIcon() && !!this.rootAncestor()?.icon
  );
  protected readonly firstSubAncestor = computed(() => {
    const ancestors = this.ancestors();
    return ancestors.length > 2 ? ancestors[1] : undefined;
  });
  protected readonly hiddenAncestors = computed(() => this.ancestors().slice(2, -1));
  protected readonly directParent = computed(() => {
    const ancestors = this.ancestors();
    return ancestors.length > 1 ? ancestors.at(-1) : undefined;
  });

  private readonly header = viewChild<ElementRef<HTMLElement>>('header');
  private readonly rootRow = viewChild<ElementRef<HTMLElement>>('rootRow');
  private readonly hiddenMenuTrigger = viewChild(CdkMenuTrigger);

  constructor() {
    // The content of the hidden levels menu is outdated once the pinned ancestors change.
    effect(() => {
      this.ancestors();
      this.hiddenMenuTrigger()?.close();
    });
  }

  protected navigateTo(item: TreeItem): void {
    // The header at the destination: None above a root, only the root row above
    // its children and the root with the breadcrumb row above everything deeper.
    const level = item.level ?? 0;
    const header = level > 1 ? this.header() : level === 1 ? this.rootRow() : undefined;
    this.stickyHeaderService.navigateTo(item, header?.nativeElement.offsetHeight ?? 0);
  }
}
