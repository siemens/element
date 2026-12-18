/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import {
  AfterViewInit,
  ChangeDetectorRef,
  Directive,
  EmbeddedViewRef,
  inject,
  Injector,
  IterableChangeRecord,
  IterableChanges,
  IterableDiffer,
  IterableDiffers,
  OnDestroy,
  OutputRefSubscription,
  TemplateRef,
  ViewContainerRef
} from '@angular/core';

import { TREE_ITEM_CONTEXT } from '../si-tree-view-item-context';
import { TreeItem, TreeItemContext } from '../si-tree-view.model';
import { SI_TREE_VIEW } from '../si-tree-view.token';

/**
 * @figmaMainComponentId 117:53909
 */
@Directive({
  selector: '[siTreeViewItem]'
})
export class SiTreeViewItemDirective implements AfterViewInit, OnDestroy {
  private templateRef = inject(TemplateRef);
  private viewContainerRef = inject(ViewContainerRef);
  private parent = inject(SI_TREE_VIEW);
  private differs = inject(IterableDiffers);
  private cdRef = inject(ChangeDetectorRef);
  private differ: IterableDiffer<TreeItem> | null = null;
  private trackBy?: (index: number, item: TreeItem) => unknown;
  private subscription!: OutputRefSubscription;
  private itemsVirtualizedDirty = true;

  ngAfterViewInit(): void {
    if (this.itemsVirtualizedDirty) {
      this.itemsVirtualizedDirty = false;
      const value = this.parent.itemsVirtualized;
      if (!this.differ && value) {
        this.differ = this.differs.find(value).create(this.parent.trackBy());
      }
    }
    queueMicrotask(() => {
      this.evaluateDiffer();
      // The tree measures its items when it is checked. For the first items rendered here,
      // this check is already over. Without another one, the item height stays unknown
      // until the next interaction.
      this.parent.markForCheck();
    });

    this.subscription = this.parent.evaluateForTreeItemsDiffer.subscribe(_ =>
      this.evaluateDiffer()
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  private evaluateDiffer(): void {
    const items = this.parent.itemsVirtualized;
    const trackBy = this.parent.trackBy();
    if (this.trackBy !== trackBy) {
      this.trackBy = trackBy;
      this.differ = this.differs.find(items).create(trackBy);
      this.viewContainerRef.clear();
    }
    if (this.differ) {
      const changes = this.differ.diff(items);
      if (changes) this.applyChanges(changes);
    }
  }

  private applyChanges(changes: IterableChanges<TreeItem>): void {
    const viewContainer = this.viewContainerRef;
    changes.forEachOperation(
      (
        record: IterableChangeRecord<TreeItem>,
        adjustedPreviousIndex: number | null,
        currentIndex: number | null
      ) => {
        if (record.previousIndex == null) {
          viewContainer.createEmbeddedView(
            this.templateRef,
            {
              treeItem: record.item,
              index: record.currentIndex,
              parent: this.parent
            },
            {
              injector: Injector.create({
                providers: [
                  {
                    provide: TREE_ITEM_CONTEXT,
                    useValue: {
                      record,
                      parent: this.parent
                    }
                  }
                ]
              }),
              index: currentIndex ?? undefined
            }
          );
        } else if (currentIndex == null) {
          viewContainer.remove(adjustedPreviousIndex ?? undefined);
        } else if (adjustedPreviousIndex !== null) {
          const view = viewContainer.get(adjustedPreviousIndex) as EmbeddedViewRef<TreeItemContext>;
          viewContainer.move(view, currentIndex);
          view.context.treeItem = record.item;
        }
      }
    );

    for (let i = 0, ilen = viewContainer.length; i < ilen; i++) {
      const viewRef = viewContainer.get(i) as EmbeddedViewRef<TreeItemContext>;
      const context = viewRef.context;
      context.index = i;
    }

    changes.forEachIdentityChange((record: IterableChangeRecord<TreeItem>) => {
      if (record.currentIndex !== null) {
        const viewRef = viewContainer.get(record.currentIndex) as EmbeddedViewRef<TreeItemContext>;
        viewRef.context.treeItem = record.item;
      }
    });

    this.cdRef.detectChanges();
  }

  static ngTemplateContextGuard(
    _dir: SiTreeViewItemDirective,
    ctx: unknown
  ): ctx is TreeItemContext {
    return true;
  }
}
