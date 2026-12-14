/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { afterNextRender, ElementRef, inject, Injectable, Injector, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { areAnimationsDisabled } from '@siemens/element-ng/common';
import { ResizeObserverService } from '@siemens/element-ng/resize-observer';
import { animationFrameScheduler, merge, Subject } from 'rxjs';
import { auditTime, startWith } from 'rxjs/operators';

import { SiTreeViewConverterService } from '../si-tree-view-converter.service';
import { SiTreeViewItemHeightService } from '../si-tree-view-item-height.service';
import { ClickEventArgs, TreeItem } from '../si-tree-view.model';
import { SiTreeViewService } from '../si-tree-view.service';
import { SI_TREE_VIEW } from '../si-tree-view.token';
import { ROOT_LEVEL } from '../si-tree-view.utils';

/** A row counts as scrolled past once no more than this many pixels of it are visible. */
const SCROLL_THRESHOLD = 4;
/** Time a navigation waits for the virtualization to render the row of its target. */
const NAVIGATION_TIMEOUT = 3000;
const FLASH_CLASS = 'si-tree-view-item-flash';

const ancestorsOf = (item?: TreeItem): TreeItem[] => {
  const ancestors: TreeItem[] = [];
  for (let parent = item?.parent; parent && parent.level !== ROOT_LEVEL; parent = parent.parent) {
    ancestors.unshift(parent);
  }
  return ancestors;
};

const samePath = (a: TreeItem[], b: TreeItem[]): boolean =>
  a.length === b.length && a.every((item, index) => item === b[index]);

/** Number of rows of the header: none, the root row, or the root and the breadcrumb row. */
const headerRows = (ancestors: TreeItem[]): number => Math.min(ancestors.length, 2);

/**
 * Tracks the ancestors to pin while the tree is scrolled and navigates to them.
 * Provided by `SiTreeViewStickyHeaderComponent`, so nothing of this runs unless
 * `stickyAncestors` is active.
 *
 * @internal
 */
@Injectable()
export class SiTreeViewStickyHeaderService {
  /**
   * Scrolled-past ancestors of the first row that is visible below the header,
   * ordered from the root to the direct parent.
   *
   * @defaultValue []
   */
  readonly ancestors = signal<TreeItem[]>([], { equal: samePath });

  /**
   * Width of the vertical scrollbar of the tree, which the header must not cover.
   *
   * @defaultValue 0
   */
  readonly scrollbarWidth = signal(0);

  private readonly treeView = inject(SI_TREE_VIEW);
  private readonly treeViewService = inject(SiTreeViewService);
  private readonly converterService = inject(SiTreeViewConverterService);
  private readonly itemHeightService = inject(SiTreeViewItemHeightService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly navigation = new Subject<void>();
  private target?: { item: TreeItem; headerHeight: number; expires: number };

  constructor() {
    merge(
      this.treeViewService.scroll$,
      this.treeView.evaluateForTreeItemsDiffer,
      this.itemHeightService.itemHeightChange,
      inject(ResizeObserverService).observe(this.scroller, 100, false, true),
      this.navigation
    )
      .pipe(startWith(undefined), auditTime(0, animationFrameScheduler), takeUntilDestroyed())
      .subscribe(() => this.update());
  }

  /**
   * Scrolls the row of an ancestor to the place below the header it has there,
   * then focuses and highlights the row. Selects the ancestor if selection is enabled.
   *
   * @param headerHeight - The height of the header once the ancestor is the first visible row.
   */
  navigateTo(item: TreeItem, headerHeight: number): void {
    if (this.treeView.enableSelection()) {
      this.treeViewService.clickEvent.next(new ClickEventArgs(item, new MouseEvent('click')));
    }
    this.target = { item, headerHeight, expires: performance.now() + NAVIGATION_TIMEOUT };
    if (!this.rowOf(item)) {
      // Virtualized away: head for the estimated position until the row is rendered.
      const index = this.converterService.flattenedTrees.indexOf(item);
      this.scrollTo(index * (this.itemHeightService.itemHeight ?? 0) - headerHeight);
    }
    // Completed with the next update, after a closing menu has returned the focus to its trigger.
    this.navigation.next();
  }

  private get scroller(): HTMLElement {
    return this.treeView.treeViewInnerElement().nativeElement;
  }

  /** The rendered rows. Their order matches `itemsVirtualized` of the tree. */
  private get rows(): HTMLCollectionOf<HTMLElement> {
    return this.scroller.getElementsByTagName('si-tree-view-item') as HTMLCollectionOf<HTMLElement>;
  }

  private rowOf(item: TreeItem): HTMLElement | undefined {
    return this.rows[this.treeView.itemsVirtualized.indexOf(item)];
  }

  private update(recheck = true): void {
    const scroller = this.scroller;
    this.scrollbarWidth.set(scroller.offsetWidth - scroller.clientWidth);

    const previous = this.ancestors();
    this.ancestors.set(this.findAncestors());
    if (recheck && headerRows(previous) !== headerRows(this.ancestors())) {
      // The header overlays the rows, so its new height can change the first visible row.
      // Evaluate once more with the rendered height. Only once, to never flicker between heights.
      afterNextRender(() => this.update(false), { injector: this.injector });
    }

    this.completeNavigation();
  }

  private findAncestors(): TreeItem[] {
    const scroller = this.scroller;
    if (scroller.scrollTop <= SCROLL_THRESHOLD) {
      return [];
    }
    // The host is a zero-height anchor above the scroll container. Its only element is the
    // header overlaying the rows, which is rendered as long as ancestors are pinned.
    const headerHeight = this.host.firstElementChild?.clientHeight ?? 0;
    const headerBottom = scroller.getBoundingClientRect().top + headerHeight;
    // Binary search for the first row extending below the header, rows are stacked in order.
    // All its ancestors are at least one row further up and therefore scrolled past.
    const rows = this.rows;
    let first = 0;
    let end = rows.length;
    while (first < end) {
      const middle = Math.floor((first + end) / 2);
      if (rows[middle].getBoundingClientRect().bottom > headerBottom + SCROLL_THRESHOLD) {
        end = middle;
      } else {
        first = middle + 1;
      }
    }
    return ancestorsOf(this.treeView.itemsVirtualized[first]);
  }

  /** Completes a pending navigation as soon as the row of its target is rendered. */
  private completeNavigation(): void {
    const target = this.target;
    if (!target) {
      return;
    }
    const index = this.treeView.itemsVirtualized.indexOf(target.item);
    const row = this.rows[index] as HTMLElement | undefined;
    if (row || performance.now() > target.expires) {
      this.target = undefined;
    }
    if (!row) {
      return;
    }

    // The top margin of a top-level row is scrolled into view with it.
    const scroller = this.scroller;
    const top =
      scroller.scrollTop +
      row.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top -
      parseFloat(getComputedStyle(row).marginTop);
    this.scrollTo(top - target.headerHeight);

    this.treeView.setActiveIndex(index);
    row.focus({ preventScroll: true });

    // Reading the layout in between restarts the highlight if the row is still flashing.
    row.classList.remove(FLASH_CLASS);
    row.getBoundingClientRect();
    row.classList.add(FLASH_CLASS);
    row.addEventListener('animationend', () => row.classList.remove(FLASH_CLASS), { once: true });
  }

  private scrollTo(top: number): void {
    this.scroller.scrollTo({ top, behavior: areAnimationsDisabled() ? 'instant' : 'smooth' });
  }
}
