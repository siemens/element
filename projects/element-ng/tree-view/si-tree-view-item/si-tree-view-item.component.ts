/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { FocusableOption } from '@angular/cdk/a11y';
import { CdkContextMenuTrigger, CdkMenuTrigger } from '@angular/cdk/menu';
import { NgTemplateOutlet } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  DestroyRef,
  DoCheck,
  effect,
  ElementRef,
  HostBinding,
  inject,
  OnInit,
  signal,
  TemplateRef,
  viewChild
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { correctKeyRTL, MenuItem as MenuItemLegacy } from '@siemens/element-ng/common';
import { SiIconComponent } from '@siemens/element-ng/icon';
import { SiLoadingSpinnerComponent } from '@siemens/element-ng/loading-spinner';
import { MenuItem, SiMenuFactoryComponent } from '@siemens/element-ng/menu';
import { SiTranslatePipe } from '@siemens/element-translate-ng/translate';
import { asyncScheduler, Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';

import { TREE_ITEM_CONTEXT } from '../si-tree-view-item-context';
import {
  CheckboxClickEventArgs,
  ClickEventArgs,
  FolderStateEventArgs,
  TreeItem
} from '../si-tree-view.model';
import { SiTreeViewService } from '../si-tree-view.service';
import {
  boxClicked,
  doFolderStateChange,
  removeUndefinedState,
  ROOT_LEVEL,
  setActive
} from '../si-tree-view.utils';

@Component({
  selector: 'si-tree-view-item',
  imports: [
    CdkContextMenuTrigger,
    CdkMenuTrigger,
    NgTemplateOutlet,
    SiIconComponent,
    SiLoadingSpinnerComponent,
    SiMenuFactoryComponent,
    SiTranslatePipe
  ],
  templateUrl: './si-tree-view-item.component.html',
  styleUrl: './si-tree-view-item.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    class: 'drop-line-placeholder focus-inside',
    role: 'treeitem',
    '[attr.tabindex]':
      'treeItemContext.record.currentIndex === treeViewComponent.activeIndex ? 0 : -1',
    '[class.si-tree-ellipsis]': '!treeViewComponent.horizontalScrolling()',
    '[class.si-tree-view-top-level-item]':
      '!treeViewComponent.compactMode() && (treeViewComponent.flatTree() || (treeItem.level ?? 0) < 1)',
    '[attr.aria-haspopup]': 'isContextMenuButtonVisible()',
    '(contextmenu)': 'onContextMenu($event)',
    '(keydown)': 'onKeydown($event)'
  }
})
export class SiTreeViewItemComponent implements OnInit, AfterViewInit, FocusableOption, DoCheck {
  private element = inject(ElementRef);
  private siTreeViewService = inject(SiTreeViewService);
  private cdRef = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);
  protected treeItemContext = inject(TREE_ITEM_CONTEXT);
  protected treeViewComponent = this.treeItemContext.parent;
  /** @internal */
  // The differ may replace this item while retaining the component instance.
  get treeItem(): TreeItem {
    return this.treeItemContext.record.item;
  }
  private scrollIntoView: Subject<TreeItem> = this.treeViewComponent.scrollChildIntoView;
  private childrenLoaded: Subject<TreeItem> = this.treeViewComponent.childrenLoaded;

  protected templates = this.treeViewComponent.templates;

  private readonly _contextMenuItems = this.treeViewComponent.contextMenuItems;

  protected readonly contextMenuItems = signal<(MenuItemLegacy | MenuItem)[] | null>([]);

  protected readonly isContextMenuButtonVisible = computed(() => {
    return (
      this.enableContextMenuButton() &&
      !!this._contextMenuItems() &&
      !!this.contextMenuItems()?.length
    );
  });

  protected readonly stickyEndItems = this.treeViewComponent.horizontalScrolling;

  protected icons = this.treeViewComponent.computedIcons;

  private savedElement: ElementRef | undefined;
  private indentLevel = this.treeItem.level ?? 0;
  private nextSiblingElement!: HTMLElement;
  private readonly currentItem = signal<TreeItem>(this.treeItem);
  protected readonly menuTrigger = viewChild(CdkMenuTrigger);

  protected readonly indentationLineStart = this.treeViewComponent.indentationLineStart;

  protected readonly showIndentationLine = computed(() => {
    this.treeViewComponent.treeStateVersion();
    const activeParent = this.treeViewComponent.activeIndentationLineParent();
    if (!activeParent) {
      return false;
    }
    let current = this.currentItem().parent;
    while (current && current.level !== ROOT_LEVEL) {
      if (current === activeParent) {
        return true;
      }
      current = current.parent;
    }
    return false;
  });

  @HostBinding('attr.aria-level')
  protected get ariaLevel(): number {
    return (this.treeItem.level ?? 0) + 1;
  }

  @HostBinding('attr.aria-setsize')
  protected get ariaSetsize(): number {
    return this.treeItem.parent?.children?.length ?? 1;
  }

  @HostBinding('attr.aria-posinset')
  protected ariaPosinset?: number;

  @HostBinding('attr.aria-selected')
  protected get ariaSelected(): boolean | null {
    return this.enableSelection() && this.treeItem.selectable ? !!this.treeItem.selected : null;
  }

  @HostBinding('attr.aria-checked')
  protected get ariaChecked(): boolean | null {
    return this.showCheckOrOptionBox && this.treeItem.selectable
      ? this.treeItem.checked === 'checked'
      : null;
  }

  @HostBinding('attr.aria-expanded')
  protected get ariaExpanded(): boolean | null {
    if (this.treeItem.state === 'leaf') {
      return null;
    }
    return this.treeItem.state === 'expanded';
  }

  constructor() {
    this.updateContextMenuItem();
  }

  ngOnInit(): void {
    this.scrollIntoView
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(event => this.onScrollIntoViewByConsumer(event));

    this.childrenLoaded
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(event => this.childrenLoadingDone(event));

    this.siTreeViewService.triggerMarkForCheck
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.cdRef.markForCheck());
  }

  ngDoCheck(): void {
    if (this.currentItem() !== this.treeItem) {
      this.currentItem.set(this.treeItem);
    }
    if (this.treeItem.parent?.children && this.ariaPosinset) {
      if (this.treeItem.parent.children[this.ariaPosinset - 1] !== this.treeItem) {
        this.ariaPosinset = this.treeItem.parent.children.indexOf(this.treeItem) + 1;
      }
    } else if (this.treeItem.parent?.children) {
      this.ariaPosinset = this.treeItem.parent.children.indexOf(this.treeItem) + 1;
    } else {
      this.ariaPosinset = 1;
    }
  }

  ngAfterViewInit(): void {
    if (this.savedElement) {
      this.siTreeViewService.scrollIntoViewEvent.next(this.savedElement);
      this.savedElement = undefined;
    }
    this.nextSiblingElement = this.element.nativeElement?.nextElementSibling;
  }

  protected readonly enableSelection = this.treeViewComponent.enableSelection;

  protected readonly enableContextMenuButton = this.treeViewComponent.enableContextMenuButton;

  protected readonly enableDataField1 = this.treeViewComponent.enableDataField1;

  protected readonly enableDataField2 = this.treeViewComponent.enableDataField2;

  protected readonly deleteChildrenOnCollapse = this.treeViewComponent.deleteChildrenOnCollapse;

  private get indentation(): number {
    return this.siTreeViewService.groupedList
      ? 0
      : this.indentLevel * this.siTreeViewService.childrenIndentation;
  }

  protected get paddingStart(): string {
    return `${this.indentation}px`;
  }

  /** Indentation plus the space the start toggle occupies, so leaf items align with foldable ones. */
  protected get biggerPaddingStart(): string {
    return this.showFolderStateStart
      ? `calc(${this.indentation}px + var(--si-tree-view-icon-size))`
      : `${this.indentation}px`;
  }

  protected get negativeBiggerPaddingStart(): string {
    return this.showFolderStateStart
      ? `calc(${-this.indentation}px - var(--si-tree-view-icon-size))`
      : `${-this.indentation}px`;
  }

  protected get isGroupedItem(): boolean {
    return this.siTreeViewService.isGroupedItem(this.treeItem);
  }

  protected get showFolderStateStart(): boolean {
    return (
      this.treeViewComponent.hasAnyChildren &&
      this.treeViewComponent.folderStateStart() &&
      !this.treeViewComponent.flatTree() &&
      (!!this.isGroupedItem || !this.siTreeViewService.groupedList)
    );
  }

  protected get showFolderStateEnd(): boolean {
    return this.treeViewComponent.hasAnyChildren && !this.showFolderStateStart;
  }

  protected get isExpanding(): boolean {
    return this.treeItem.state === 'expanding';
  }

  protected readonly showStateIndicator = this.treeViewComponent.enableStateIndicator;

  protected readonly showIcon = computed(() => {
    return this.treeViewComponent.enableIcon() && !!this.treeItem.icon;
  });

  protected get showCheckOrOptionBox(): boolean {
    return !!this.treeItem.showCheckbox || !!this.treeItem.showOptionbox;
  }

  private updateContextMenuItem(): void {
    effect(onCleanup => {
      const contextMenuItems = this._contextMenuItems();

      if (Array.isArray(contextMenuItems)) {
        this.contextMenuItems.set(contextMenuItems);
      } else {
        const menuItems = contextMenuItems(this.treeItem);
        if (Array.isArray(menuItems)) {
          this.contextMenuItems.set(menuItems);
        } else if (menuItems) {
          const sub = menuItems.subscribe(items => {
            this.contextMenuItems.set(items);
          });
          onCleanup(() => sub.unsubscribe());
        }
      }
    });
  }

  protected getItemFolderStateClass(): string {
    if (this.treeItem.state === 'collapsed') {
      if (this.treeViewComponent.flatTree()) {
        // flat tree mode
        return this.icons().itemCollapsedFlat;
      } else if (this.treeViewComponent.folderStateStart()) {
        // normal tree mode; folder state icon shown on the left (in LTR) side
        return this.icons().itemCollapsedLeft; // si-tree-view-item-collapsed
      } else {
        // normal tree mode; folder state icon shown on the right (in LTR) side
        return this.icons().itemCollapsed; // si-tree-view-item-collapsed
      }
    } else if (this.treeItem.state === 'expanding') {
      return 'si-tree-view-item-expanding'; // because empty is treated as disabled
    } else if (this.treeItem.state === 'expanded') {
      if (this.treeViewComponent.flatTree()) {
        // flat tree mode
        return this.icons().itemExpandedFlat;
      } else if (this.treeViewComponent.folderStateStart()) {
        // normal tree mode; folder state icon shown on the left (in LTR) side
        return this.icons().itemExpandedLeft; // si-tree-view-item-expanded
      } else {
        // normal tree mode; folder state icon shown on the right (in LTR) side
        return this.icons().itemExpanded; // si-tree-view-item-expanded
      }
    }
    return '';
  }

  protected getStateIndicatorColor(): string {
    return this.treeItem ? (this.treeItem.stateIndicatorColor ?? '') : '';
  }

  protected onItemFolderClicked(newState?: string): void {
    this.nextSiblingElement = this.element.nativeElement?.nextElementSibling;
    const oldState = removeUndefinedState(this.treeItem.state);
    doFolderStateChange(this.treeItem, this.deleteChildrenOnCollapse(), newState);

    this.siTreeViewService.folderClickEvent.next(
      new FolderStateEventArgs(this.treeItem, oldState, removeUndefinedState(this.treeItem.state))
    );

    if (this.treeItem.state === 'expanding') {
      this.siTreeViewService.loadChildrenEvent.next(this.treeItem);
    }

    if (this.treeItem.state === 'expanded') {
      this.scrollChildNodeIntoViewPort();
    }
  }

  private childrenLoadingDone(item: TreeItem): void {
    if (item === this.treeItem) {
      asyncScheduler.schedule(() => this.scrollChildNodeIntoViewPort(), 0);
    }
  }

  private scrollChildNodeIntoViewPort(): void {
    const task = (): void => {
      const container: HTMLElement = this.element.nativeElement.closest('.si-tree-view');
      const first: HTMLElement = this.element.nativeElement;
      this.nextSiblingElement =
        (this.nextSiblingElement?.previousElementSibling as HTMLElement) ?? this.nextSiblingElement;
      const last: HTMLElement = container?.contains(this.nextSiblingElement)
        ? this.nextSiblingElement
        : this.element.nativeElement.parentElement?.lastElementChild;
      const fits =
        container?.offsetHeight -
          (last?.offsetTop + last?.getBoundingClientRect().height - first?.offsetTop) >=
        0;
      const targetElement = fits ? last : first;
      if (targetElement) {
        const observer: IntersectionObserver = new window.IntersectionObserver(
          ([entry]) => {
            requestAnimationFrame(() => {
              const scrollElement = (targetElement.firstChild as HTMLElement) ?? targetElement;
              if (fits) {
                scrollElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
              } else {
                // scrollIntoView messes up with page scroll when body also has a scroll for { block : 'start' }
                const totalScrollTop =
                  container?.scrollTop +
                  first?.getBoundingClientRect().top -
                  container?.getBoundingClientRect().top;
                container?.scrollTo({ top: totalScrollTop, behavior: 'smooth' });
              }
            });
            observer.disconnect();
          },
          {
            root: null,
            threshold: 1
          }
        );
        observer.observe(targetElement);
      }
    };
    asyncScheduler.schedule(task, 0);
  }

  protected onItemClicked(event: Event): void {
    const previousActive = this.treeItem.active;
    this.siTreeViewService.clickEvent.next(new ClickEventArgs(this.treeItem, event as MouseEvent));

    if (
      !this.enableSelection() &&
      (this.treeViewComponent.enableCheckbox() || this.treeViewComponent.enableOptionbox())
    ) {
      this.onBoxClicked();
    }

    // Toggle expand when item is collapsed, collapse only if the node is active
    const toggle =
      (this.treeItem.state === 'expanded' && previousActive) || this.treeItem.state === 'collapsed';
    if (this.expandOnClick() && toggle) {
      this.onItemFolderClicked();
    }
  }

  protected onMouseDownTreeItem(event: MouseEvent): void {
    if (event.shiftKey) {
      // let selection: Selection = window.getSelection();
      // selection.removeAllRanges();
      // we do not want the tree item text selected: thus we prevent the default behavior in this situation
      event.preventDefault();
    }
  }

  protected onToggleContextMenuOpen(): void {
    setActive(this.treeItem, true);
    this.siTreeViewService.scroll$
      .pipe(takeUntil(this.menuTrigger()!.closed), take(1))
      .subscribe(() => this.menuTrigger()?.close());
  }

  protected onToggleContextMenuClose(): void {
    setTimeout(() => this.element.nativeElement.focus());
  }

  protected getInputType(): string {
    // This method will be called only when either of the showCheckbox or showOptionBox is true, thus
    // following condition can be shortened
    return this.treeItem.showCheckbox ? 'checkbox' : 'radio';
  }

  protected onBoxClicked(): void {
    if (!this.treeItem.selectable) {
      return;
    }
    const oldState = this.treeItem.checked ?? 'unchecked';
    boxClicked(this.treeItem, this.treeViewComponent.inheritChecked());
    this.siTreeViewService.checkboxClickEvent.next(
      new CheckboxClickEventArgs(this.treeItem, oldState, this.treeItem.checked ?? 'unchecked')
    );
  }

  protected renderMatchingTemplate(treeItem: TreeItem): TemplateRef<any> {
    // we check in the HTML template if templates exist.
    const templateDirective = this.templates()!.find(td => td.name() === treeItem.templateName);
    return templateDirective ? templateDirective.template : this.templates()![0].template;
  }

  protected onContextMenu(event: Event): boolean {
    this.handleContextMenuEvent(event);
    return false;
  }

  protected onKeydown(event: KeyboardEvent): void {
    const rtlCorrectedKey = correctKeyRTL(event.key);
    if (rtlCorrectedKey === 'Enter') {
      event.preventDefault();
      this.onItemClicked(event);
    } else if (rtlCorrectedKey === 'ContextMenu' || (rtlCorrectedKey === 'F10' && event.shiftKey)) {
      this.handleContextMenuEvent(event);
    } else if (rtlCorrectedKey === 'ArrowLeft') {
      if (
        (!this.treeViewComponent.flatTree() &&
          this.showFolderStateStart &&
          (this.treeItem.state !== 'leaf' || this.isGroupedItem)) ||
        this.showFolderStateEnd
      ) {
        event.preventDefault();
        if (this.treeItem.state !== 'collapsed' && this.treeItem.state !== 'leaf') {
          this.onItemFolderClicked('collapsed');
          return;
        }
      }
      this.siTreeViewService.focusParentEvent.next(this.treeItem);
    } else if (rtlCorrectedKey === 'ArrowRight') {
      if (
        (this.showFolderStateStart && (this.treeItem.state !== 'leaf' || this.isGroupedItem)) ||
        this.showFolderStateEnd
      ) {
        event.preventDefault();
        if (this.treeItem.state !== 'expanded') {
          this.onItemFolderClicked('expanded');
          return;
        }
      }
      this.siTreeViewService.focusFirstChildEvent.next(this.treeItem);
    } else if (rtlCorrectedKey === 'Space' || rtlCorrectedKey === ' ') {
      event.preventDefault();
      if (this.showCheckOrOptionBox) {
        this.onBoxClicked();
      } else {
        this.onItemClicked(event);
      }
    }
  }

  private handleContextMenuEvent(event: Event): void {
    if (
      this.isContextMenuButtonVisible() &&
      this.contextMenuItems()?.some(
        item =>
          (!item.type && !item.disabled && !item.isHeading && item.title !== '-') ||
          (item.type !== 'divider' &&
            item.type !== 'header' &&
            (item.type !== 'radio-group' ||
              item.children.some(radioItem => radioItem.type === 'radio' && !radioItem.disabled)) &&
            item.type !== 'radio-group' &&
            !item.disabled)
      )
    ) {
      event.preventDefault();
      event.stopPropagation();
      // Without the setTimeout in Firefox native menu will open as well.
      // Event suppression does not work.
      // Re-check in the future if FF fixes it.
      setTimeout(() => {
        const menuTrigger = this.menuTrigger();
        menuTrigger?.open();
        menuTrigger?.getMenu()!.focusFirstItem('keyboard');
      });
    } else {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  /**
   * Focuses the tree item.
   */
  focus(): void {
    this.element.nativeElement.focus();
  }

  /**
   * Get tree item label.
   */
  getLabel(): string {
    return this.treeItem?.label ?? '';
  }

  /**
   * Called by the consumer when they want a node to be scrolled into view.
   */
  private onScrollIntoViewByConsumer(item: TreeItem): void {
    if (item === this.treeItem) {
      this.savedElement = this.element;
      this.siTreeViewService.scrollIntoViewEvent.next(this.element);
    }
  }

  private expandOnClick(): boolean {
    return (
      this.treeViewComponent.expandOnClick() &&
      this.treeItem.state !== 'leaf' &&
      !!this.treeItem.selectable &&
      !this.treeViewComponent.flatTree()
    );
  }
}
