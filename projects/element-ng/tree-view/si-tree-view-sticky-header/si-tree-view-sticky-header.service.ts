/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { DestroyRef, effect, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ResizeObserverService } from '@siemens/element-ng/resize-observer';
import { merge } from 'rxjs';

import { SiTreeViewConverterService } from '../si-tree-view-converter.service';
import { SiTreeViewItemHeightService } from '../si-tree-view-item-height.service';
import { SiTreeViewVirtualizationService } from '../si-tree-view-virtualization.service';
import { TreeItem } from '../si-tree-view.model';
import { SiTreeViewService } from '../si-tree-view.service';
import { SI_TREE_VIEW } from '../si-tree-view.token';
import { ROOT_LEVEL } from '../si-tree-view.utils';

const STICKY_SCROLL_THRESHOLD = 4;
const STICKY_FLASH_DURATION_MS = 1500;

/**
 * Manages scroll tracking, ancestor pinning, navigation, and row flash highlight
 * for `SiTreeViewStickyHeaderComponent`. Provided at the sticky header level so
 * none of this logic runs unless `stickyAncestors` is active.
 *
 * @internal
 */
@Injectable()
export class SiTreeViewStickyHeaderService {
  /**
   * Ordered list of pinned ancestors from root (index 0) to direct parent.
   *
   * @defaultValue []
   */
  readonly ancestors = signal<TreeItem[]>([]);

  /**
   * Horizontal offset matching the vertical scrollbar width of the scroll container.
   *
   * @defaultValue 0
   */
  readonly scrollbarOffset = signal(0);

  private readonly treeView = inject(SI_TREE_VIEW);
  private readonly treeViewService = inject(SiTreeViewService);
  private readonly converterService = inject(SiTreeViewConverterService);
  private readonly virtualizationService = inject(SiTreeViewVirtualizationService);
  private readonly itemHeightService = inject(SiTreeViewItemHeightService);
  private readonly resizeObserver = inject(ResizeObserverService);
  private readonly destroyRef = inject(DestroyRef);

  private scrollContainer?: HTMLElement;
  private headerHost?: HTMLElement;
  private updateRafId?: number;
  private flashTimeoutId?: ReturnType<typeof setTimeout>;
  private flashRestartRafId?: number;
  private pendingFocusItem?: TreeItem;
  private lastFeedbackScrollTop?: number;

  constructor() {
    effect(() => {
      this.treeView.compactMode();
      if (this.scrollContainer) {
        this.scheduleUpdate();
      }
    });

    this.destroyRef.onDestroy(() => {
      this.cancelScheduledWork();
      this.treeViewService.stickyHeaderHeight.set(0);
      this.treeViewService.flashedItem.set(undefined);
      this.treeViewService.triggerMarkForCheck.next();
    });
  }

  /** Attaches scroll, resize, and tree structure listeners for the active sticky header. */
  init(scrollContainer: HTMLElement, headerHost: HTMLElement): void {
    this.scrollContainer = scrollContainer;
    this.headerHost = headerHost;

    merge(
      this.treeViewService.scroll$,
      this.treeView.evaluateForTreeItemsDiffer,
      this.itemHeightService.itemHeightChange,
      this.resizeObserver.observe(scrollContainer, 100, true, true)
    )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.scheduleUpdate());

    this.virtualizationService.itemsVirtualizedChanged
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        if (this.pendingFocusItem) {
          const pending = this.pendingFocusItem;
          queueMicrotask(() => {
            if (
              this.pendingFocusItem === pending &&
              this.treeView.focusItemWithoutScroll(pending)
            ) {
              this.pendingFocusItem = undefined;
            }
          });
        }
      });

    this.scheduleUpdate();
  }

  /** Scrolls to, focuses, and flashes the chosen ancestor item. */
  navigateToAncestor(target: TreeItem): void {
    const container = this.scrollContainer;
    if (!container) {
      return;
    }

    const flattened = this.converterService.flattenedTrees;
    const targetAncestors = this.getAncestors(target);
    const destinationHeaderHeight = this.measureDestinationHeaderHeight(targetAncestors);
    const targetTop = this.getItemTopOffset(target, container);
    const maxScrollTop = Math.max(0, container.scrollHeight - container.clientHeight);
    const destinationScrollTop = Math.min(
      maxScrollTop,
      Math.max(0, targetTop - destinationHeaderHeight)
    );
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      container.scrollTo({ top: destinationScrollTop, behavior: 'instant' });
      if (this.treeView.isVirtualized()) {
        this.virtualizationService.handleScroll(container.scrollTop, flattened);
      }
      this.setAncestors(container.scrollTop > STICKY_SCROLL_THRESHOLD ? targetAncestors : []);
      this.evaluate();
    } else {
      this.setAncestors(destinationScrollTop > STICKY_SCROLL_THRESHOLD ? targetAncestors : []);
      container.scrollTo({ top: destinationScrollTop, behavior: 'smooth' });
    }

    queueMicrotask(() => {
      if (!this.treeView.focusItemWithoutScroll(target)) {
        this.pendingFocusItem = target;
      }
    });

    this.triggerItemFlash(target);
  }

  /**
   * Reads the rendered header height from the DOM after render and runs at most
   * one height-feedback pass for the current scroll position when it changes.
   */
  syncMeasuredHeight(): void {
    const measured = this.headerHost?.offsetHeight ?? 0;
    const previous = this.treeViewService.stickyHeaderHeight();
    if (measured === previous) {
      return;
    }
    this.treeViewService.stickyHeaderHeight.set(measured);
    const scrollTop = this.scrollContainer?.scrollTop;
    if (
      scrollTop !== undefined &&
      scrollTop > STICKY_SCROLL_THRESHOLD &&
      this.lastFeedbackScrollTop !== scrollTop
    ) {
      this.lastFeedbackScrollTop = scrollTop;
      this.evaluate(true);
    }
  }

  private scheduleUpdate(): void {
    if (this.updateRafId !== undefined) {
      return;
    }
    this.updateRafId = requestAnimationFrame(() => {
      this.updateRafId = undefined;
      this.evaluate();
    });
  }

  private evaluate(isHeightFeedback = false): void {
    const container = this.scrollContainer;
    if (!container) {
      this.setAncestors([]);
      return;
    }

    this.scrollbarOffset.set(Math.max(0, container.offsetWidth - container.clientWidth));

    const scrollTop = container.scrollTop;
    if (!isHeightFeedback && this.lastFeedbackScrollTop !== scrollTop) {
      this.lastFeedbackScrollTop = undefined;
    }

    if (scrollTop <= STICKY_SCROLL_THRESHOLD) {
      this.setAncestors([]);
      return;
    }

    const currentHeight = this.headerHost?.offsetHeight ?? 0;
    const ancestors = this.computePinnedAncestors(container, scrollTop, currentHeight);
    this.setAncestors(ancestors);
  }

  private measureDestinationHeaderHeight(targetAncestors: TreeItem[]): number {
    if (targetAncestors.length === 0) {
      return 0;
    }
    if (targetAncestors.length === 1) {
      const rootItem = this.headerHost?.querySelector<HTMLElement>(
        '.si-tree-view-sticky-root-item'
      );
      return rootItem?.offsetHeight ?? this.headerHost?.offsetHeight ?? 0;
    }
    return this.headerHost?.offsetHeight ?? 0;
  }

  private setAncestors(next: TreeItem[]): void {
    const prev = this.ancestors();
    const samePath =
      prev.length === next.length && prev.every((item, index) => item === next[index]);
    if (samePath) {
      return;
    }
    this.ancestors.set(next);
  }

  private computePinnedAncestors(
    container: HTMLElement,
    scrollTop: number,
    headerHeight: number
  ): TreeItem[] {
    const flattened = this.converterService.flattenedTrees;
    if (!flattened.length) {
      return [];
    }

    const cutoff = scrollTop + headerHeight + STICKY_SCROLL_THRESHOLD;
    const itemElements = container.querySelectorAll<HTMLElement>('si-tree-view-item');
    const baseIdx = this.treeView.isVirtualized() ? this.virtualizationService.itemBaseIdx : 0;
    const containerTop = container.getBoundingClientRect().top;

    let topRow: TreeItem | undefined;
    for (let i = 0; i < itemElements.length; i++) {
      const bottom = itemElements[i].getBoundingClientRect().bottom - containerTop + scrollTop;
      if (bottom > cutoff) {
        topRow = flattened[baseIdx + i];
        break;
      }
    }

    if (!topRow) {
      const itemHeight = this.itemHeightService.itemHeight;
      if (itemHeight && itemHeight > 0) {
        const idx = Math.min(flattened.length - 1, Math.max(0, Math.floor(cutoff / itemHeight)));
        topRow = flattened[idx];
      }
    }

    if (!topRow || (topRow.level ?? 0) === 0) {
      return [];
    }

    const ancestorChain = this.getAncestors(topRow);
    const pinThreshold = scrollTop + headerHeight;
    const renderedItems = this.treeView.itemsVirtualized;
    const pinned: TreeItem[] = [];

    for (const ancestor of ancestorChain) {
      const renderedIdx = renderedItems.indexOf(ancestor);
      if (renderedIdx >= 0 && renderedIdx < itemElements.length) {
        const ancestorTop =
          itemElements[renderedIdx].getBoundingClientRect().top - containerTop + scrollTop;
        if (ancestorTop < pinThreshold) {
          pinned.push(ancestor);
        }
      } else {
        const flatIdx = flattened.indexOf(ancestor);
        if (flatIdx >= 0 && flatIdx < baseIdx) {
          pinned.push(ancestor);
        }
      }
    }

    return pinned;
  }

  private getAncestors(item: TreeItem): TreeItem[] {
    const ancestors: TreeItem[] = [];
    let current = item.parent;
    while (current && current.level !== ROOT_LEVEL) {
      ancestors.push(current);
      current = current.parent;
    }
    return ancestors.reverse();
  }

  private getItemTopOffset(item: TreeItem, container: HTMLElement): number {
    const flattened = this.converterService.flattenedTrees;
    const flatIdx = flattened.indexOf(item);
    if (flatIdx <= 0) {
      return 0;
    }

    const renderedIdx = this.treeView.itemsVirtualized.indexOf(item);
    if (renderedIdx >= 0) {
      const itemElements = container.querySelectorAll<HTMLElement>('si-tree-view-item');
      if (renderedIdx < itemElements.length) {
        return (
          itemElements[renderedIdx].getBoundingClientRect().top -
          container.getBoundingClientRect().top +
          container.scrollTop
        );
      }
    }

    const itemHeight = this.itemHeightService.itemHeight ?? 0;
    return flatIdx * itemHeight;
  }

  private triggerItemFlash(target: TreeItem): void {
    if (this.flashTimeoutId !== undefined) {
      clearTimeout(this.flashTimeoutId);
    }
    if (this.flashRestartRafId !== undefined) {
      cancelAnimationFrame(this.flashRestartRafId);
      this.flashRestartRafId = undefined;
    }

    const applyFlash = (): void => {
      this.treeViewService.flashedItem.set(target);
      this.treeViewService.triggerMarkForCheck.next();
      this.flashTimeoutId = setTimeout(() => {
        this.flashTimeoutId = undefined;
        this.treeViewService.flashedItem.set(undefined);
        this.treeViewService.triggerMarkForCheck.next();
      }, STICKY_FLASH_DURATION_MS);
    };

    if (this.treeViewService.flashedItem() === target) {
      this.treeViewService.flashedItem.set(undefined);
      this.treeViewService.triggerMarkForCheck.next();
      this.flashRestartRafId = requestAnimationFrame(() => {
        this.flashRestartRafId = undefined;
        applyFlash();
      });
    } else {
      applyFlash();
    }
  }

  private cancelScheduledWork(): void {
    if (this.updateRafId !== undefined) {
      cancelAnimationFrame(this.updateRafId);
      this.updateRafId = undefined;
    }
    if (this.flashRestartRafId !== undefined) {
      cancelAnimationFrame(this.flashRestartRafId);
      this.flashRestartRafId = undefined;
    }
    if (this.flashTimeoutId !== undefined) {
      clearTimeout(this.flashTimeoutId);
      this.flashTimeoutId = undefined;
    }
  }
}
