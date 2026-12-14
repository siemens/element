/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { CdkMenuTrigger } from '@angular/cdk/menu';
import {
  afterRenderEffect,
  AfterViewInit,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  viewChild
} from '@angular/core';
import { elementRight2 } from '@siemens/element-icons';
import { addIcons, SiIconComponent } from '@siemens/element-ng/icon';
import { SiMenuDirective, SiMenuItemComponent } from '@siemens/element-ng/menu';
import { SiTooltipOverflowDirective } from '@siemens/element-ng/tooltip';
import { SiTranslatePipe, t, TranslatableString } from '@siemens/element-translate-ng/translate';

import { TreeItem } from '../si-tree-view.model';
import { SI_TREE_VIEW } from '../si-tree-view.token';
import { SiTreeViewStickyHeaderService } from './si-tree-view-sticky-header.service';

/**
 * Internal sticky header component for `SiTreeViewComponent`.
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
    '[style.inset-inline-end.px]': 'stickyHeaderService.scrollbarOffset()'
  }
})
export class SiTreeViewStickyHeaderComponent implements AfterViewInit {
  /** Scroll container element of the parent tree view. */
  readonly scrollContainer = input.required<HTMLElement>();

  /** Accessible label for the `<nav>` landmark. */
  readonly ariaLabel = input.required<TranslatableString>();

  /** Emits when the user selects any ancestor from the root row, breadcrumb, or overflow menu. */
  readonly ancestorSelected = output<TreeItem>();

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly treeView = inject(SI_TREE_VIEW);
  protected readonly stickyHeaderService = inject(SiTreeViewStickyHeaderService);

  protected readonly enableIcon = this.treeView.enableIcon;
  protected readonly ancestors = this.stickyHeaderService.ancestors;
  protected readonly icons = addIcons({ elementRight2 });
  protected readonly hiddenItemsLabel = t(
    () => $localize`:@@SI_TREE_VIEW.HIDDEN_ANCESTORS:Hidden ancestor levels`
  );

  protected readonly rootAncestor = computed(() => this.ancestors()[0]);
  protected readonly subAncestors = computed(() => this.ancestors().slice(1));
  protected readonly showRootIcon = computed(
    () => this.enableIcon() && !!this.rootAncestor()?.icon
  );
  protected readonly firstSubAncestor = computed(() => {
    const sub = this.subAncestors();
    return sub.length >= 2 ? sub[0] : undefined;
  });
  protected readonly hiddenAncestors = computed(() => {
    const sub = this.subAncestors();
    return sub.length >= 3 ? sub.slice(1, -1) : [];
  });
  protected readonly directParent = computed(() => {
    const sub = this.subAncestors();
    return sub.length > 0 ? sub[sub.length - 1] : undefined;
  });

  private readonly hiddenMenuTrigger = viewChild(CdkMenuTrigger);

  constructor() {
    // Close the hidden levels menu whenever the pinned ancestor path changes on scroll.
    effect(() => {
      this.ancestors();
      this.closeMenu();
    });

    // Sync the actual rendered header height whenever the ancestor variant updates.
    afterRenderEffect(() => {
      this.ancestors();
      this.stickyHeaderService.syncMeasuredHeight();
    });
  }

  ngAfterViewInit(): void {
    this.stickyHeaderService.init(this.scrollContainer(), this.elementRef.nativeElement);
  }

  /** Closes the hidden levels overflow menu if open. */
  closeMenu(): void {
    this.hiddenMenuTrigger()?.close();
  }

  protected onSelect(item: TreeItem): void {
    this.closeMenu();
    this.ancestorSelected.emit(item);
    this.stickyHeaderService.navigateToAncestor(item);
  }
}
