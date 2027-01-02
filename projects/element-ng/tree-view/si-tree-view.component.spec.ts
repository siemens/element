/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import {
  Component,
  inputBinding,
  outputBinding,
  signal,
  TrackByFunction,
  viewChild
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MenuItem as MenuItemLegacy } from '@siemens/element-ng/common';
import { MenuItem } from '@siemens/element-ng/menu';
import { BehaviorSubject, map } from 'rxjs';
import { page, userEvent } from 'vitest/browser';

import { SiTreeViewItemHeightService } from './si-tree-view-item-height.service';
import { SiTreeViewComponent } from './si-tree-view.component';
import { LoadChildrenEventArgs, MenuItemsProvider, TreeItem } from './si-tree-view.model';

@Component({
  imports: [SiTreeViewComponent],
  template: `<si-tree-view
    class="vh-100"
    [style]="style()"
    [class.tree-xs]="smallSize()"
    [items]="items()"
    [trackBy]="trackBy()"
    [enableSelection]="enableSelection()"
    [enableIcon]="enableIcon()"
    [singleSelectMode]="singleSelectMode()"
    [folderStateStart]="folderStateStart()"
    [selectedItem]="selectedItem()"
    [groupedList]="groupedList()"
    [flatTree]="flatTree()"
    [enableDataField1]="enableDataField1()"
    [enableDataField2]="enableDataField2()"
    [enableContextMenuButton]="enableContextMenuButton()"
    [expandOnClick]="expandOnClick()"
    [compactMode]="compactMode()"
    [contextMenuItems]="contextMenuItems()"
    [enableStateIndicator]="enableStateIndicator()"
    [isVirtualized]="isVirtualized()"
    [enableCheckbox]="enableCheckbox()"
    [inheritChecked]="inheritChecked()"
    [enableOptionbox]="enableOptionbox()"
    [pageSize]="pageSize()"
    [pagesVirtualized]="pagesVirtualized()"
    [horizontalScrolling]="horizontalScrolling()"
    [deleteChildrenOnCollapse]="deleteChildrenOnCollapse()"
    [expandCollapseAll]="expandCollapseAll()"
    (loadChildren)="loadChildren($event)"
  />`
})
class WrapperComponent {
  readonly treeViewComponent = viewChild.required(SiTreeViewComponent);
  readonly items = signal<TreeItem[]>([
    {
      label: 'Company1',
      dataField1: 'Root1DataField1',
      dataField2: 'Root1DataField2',
      stateIndicatorColor: 'red',
      icon: 'element-project',
      children: [
        {
          label: 'Milano',
          dataField1: 'MIL'
        },
        {
          label: 'Buffalo Grove',
          dataField1: 'BG',
          stateIndicatorColor: 'red'
        }
      ]
    }
  ]);
  readonly trackBy = signal<TrackByFunction<TreeItem>>((_index, item) => item);
  loadChildren = (e: LoadChildrenEventArgs): void => {};
  readonly style = signal('');
  readonly smallSize = signal(false);
  readonly selectedItem = signal<TreeItem | TreeItem[] | undefined>(this.items()[0]);
  readonly enableSelection = signal(true);
  readonly enableIcon = signal(true);
  readonly singleSelectMode = signal(true);
  readonly folderStateStart = signal(true);
  readonly groupedList = signal(false);
  readonly flatTree = signal(false);
  readonly enableDataField1 = signal(true);
  readonly enableDataField2 = signal(false);
  readonly enableContextMenuButton = signal(true);
  readonly compactMode = signal(false);
  readonly contextMenuItems = signal<MenuItem[] | MenuItemsProvider>([
    { label: 'Item one', type: 'action', action: () => alert('action one') }
  ]);
  readonly enableStateIndicator = signal(true);
  readonly isVirtualized = signal(true);
  readonly enableCheckbox = signal(false);
  readonly inheritChecked = signal(true);
  readonly enableOptionbox = signal(false);
  readonly expandOnClick = signal(false);
  readonly pageSize = signal(10);
  readonly pagesVirtualized = signal(6);
  readonly horizontalScrolling = signal(false);
  readonly deleteChildrenOnCollapse = signal(false);
  readonly expandCollapseAll = signal(false);
  readonly updateItems = (items: TreeItem[]): void => {
    this.items.set(items);
  };
}
describe('SiTreeViewComponent', () => {
  let fixture: ComponentFixture<WrapperComponent>;
  let component: WrapperComponent;
  let debugElement: ComponentFixture<WrapperComponent>['debugElement'];
  let element: HTMLElement;

  /** Get SiTreeViewItemHeightService for tree instance */
  const getHeightService = (): SiTreeViewItemHeightService =>
    fixture.debugElement.children[0].injector.get(SiTreeViewItemHeightService);

  beforeEach(async () => {
    fixture = TestBed.createComponent(WrapperComponent);
    component = fixture.componentInstance;
    debugElement = fixture.debugElement;
    element = fixture.nativeElement;
    await fixture.whenStable();

    vi.useFakeTimers().setTimerTickMode('nextTimerAsync');
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const createTreeItems = (count: number, extraProperties?: Partial<TreeItem>): TreeItem[] => {
    const treeItems: TreeItem[] = [];
    for (let i = 1; i <= count; i++) {
      treeItems.push({
        ...extraProperties,
        label: `Test${i}`
      });
    }
    return treeItems;
  };

  it('should contain set items', () => {
    const icon = element.querySelector('.si-tree-view-item-icon');
    expect(icon?.getAttribute('data-icon')).toBe('element-project');
  });

  it('should retain item views when trackBy matches immutable item replacements', async () => {
    component.trackBy.set((_index, item) => (item.customData as { id: string }).id);
    component.items.set([
      { label: 'Original item', customData: { id: 'item-1' } },
      { label: 'Other item', customData: { id: 'item-2' } }
    ]);
    await fixture.whenStable();

    const originalItem = element.querySelector<HTMLElement>('si-tree-view-item')!;
    component.items.set([
      { label: 'Updated item', customData: { id: 'item-1' } },
      { label: 'Other item', customData: { id: 'item-2' } }
    ]);
    await fixture.whenStable();

    expect(element.querySelector('si-tree-view-item')).toBe(originalItem);
    expect(originalItem.innerText).toContain('Updated item');
  });

  it('should contain folder state start', async () => {
    component.folderStateStart.set(true);
    await fixture.whenStable();
    expect(component.treeViewComponent().folderStateStart()).toBe(true);
    expect(
      element.querySelector('.si-tree-view-root-ul .si-tree-view-li-item .element-down-2')
    ).toBeFalsy();
    expect(
      element.querySelector('.si-tree-view-root-ul .si-tree-view-li-item .element-right-2')
    ).toBeTruthy();
  });

  it('should contain folder state right', async () => {
    component.folderStateStart.set(false);
    await fixture.whenStable();
    expect(
      element.querySelector('.si-tree-view-root-ul .si-tree-view-li-item .element-down-2')
    ).toBeTruthy();
    expect(
      element.querySelector('.si-tree-view-root-ul .si-tree-view-li-item .element-right-2')
    ).toBeFalsy();
  });

  it('should enable groupedList and folder state right', async () => {
    component.folderStateStart.set(false);
    component.groupedList.set(true);
    await fixture.whenStable();
    expect(
      element.querySelector('.si-tree-view-root-ul .si-tree-view-item-group .element-down-2')
    ).toBeTruthy();
    expect(
      element.querySelector('.si-tree-view-root-ul .si-tree-view-item-group .element-right-2')
    ).toBeFalsy();
  });

  it('should enable groupedList and folder state start', async () => {
    component.folderStateStart.set(true);
    component.groupedList.set(true);
    await fixture.whenStable();
    expect(
      element.querySelector('.si-tree-view-root-ul .si-tree-view-item-group .element-down-2')
    ).toBeFalsy();
    expect(
      element.querySelector('.si-tree-view-root-ul .si-tree-view-item-group .element-right-2')
    ).toBeTruthy();
  });

  it('should be a flat tree', async () => {
    component.flatTree.set(true);
    await fixture.whenStable();
    expect(element.querySelector('.si-tree-view-header')).toBeTruthy();
  });

  describe('when switching to a flat tree', () => {
    beforeEach(async () => {
      component.selectedItem.set(undefined);
      await fixture.whenStable();
    });

    const clickItem = (index: number, multiple = false): void => {
      element
        .querySelector<HTMLElement>(
          'si-tree-view-item:nth-child(' + index + ') .si-tree-view-item-object-data'
        )!
        .dispatchEvent(
          new MouseEvent('click', { bubbles: true, metaKey: multiple, ctrlKey: multiple })
        );
    };

    const openFirstItem = (): void => {
      element.querySelector<HTMLElement>('.si-tree-view-item-toggle')!.click();
    };

    const getHeaderContent = (): string => {
      return element.querySelector('.si-tree-view-header')!.textContent!;
    };

    const getItemsContent = (): string => {
      return element.querySelector('.si-tree-view')!.textContent!;
    };

    it('should display top level', async () => {
      component.flatTree.set(true);
      await fixture.whenStable();
      const rootItem = component.items()[0];
      expect(getHeaderContent()).not.toContain(rootItem.label);
      expect(getItemsContent()).toContain(rootItem?.label);
    });

    it('should display children of last opened item', async () => {
      openFirstItem();
      const rootItem = component.items()[0];
      const item = rootItem.children![1];

      component.flatTree.set(true);
      await fixture.whenStable();
      expect(getHeaderContent()).toContain(rootItem.label);
      expect(getItemsContent()).toContain(item?.label);
    });

    it('should keep single selected item visible', async () => {
      openFirstItem();
      await fixture.whenStable();
      const rootItem = component.items()[0];
      const item = rootItem.children![1];
      clickItem(3);
      await fixture.whenStable();
      component.flatTree.set(true);
      await fixture.whenStable();
      expect(getHeaderContent()).toContain(rootItem.label);
      expect(getItemsContent()).toContain(item?.label);
    });

    it('should keep multiple selected items visible', async () => {
      component.singleSelectMode.set(false);
      openFirstItem();
      await fixture.whenStable();
      const rootItem = component.items()[0];
      const item1 = rootItem.children![0];
      const item2 = rootItem.children![1];
      clickItem(2, true);
      clickItem(3, true);
      await fixture.whenStable();
      component.flatTree.set(true);
      await fixture.whenStable();
      expect(getHeaderContent()).toContain(rootItem.label);
      expect(getItemsContent()).toContain(item1?.label);
      expect(getItemsContent()).toContain(item2?.label);
    });

    it('should keep multiple selected items visible, even if at different levels', async () => {
      component.singleSelectMode.set(false);
      openFirstItem();
      await fixture.whenStable();
      const rootItem = component.items()[0];
      clickItem(1, true);
      clickItem(3, true);
      await fixture.whenStable();
      component.flatTree.set(true);
      await fixture.whenStable();
      expect(getHeaderContent()).not.toContain(rootItem.label);
      expect(getItemsContent()).toContain(rootItem?.label);
    });

    it('should start at root level if selection is at root', async () => {
      const rootItem = component.items()[0];
      clickItem(1);
      await fixture.whenStable();
      component.flatTree.set(true);
      await fixture.whenStable();
      expect(getHeaderContent()).not.toContain(rootItem.label);
      expect(getItemsContent()).toContain(rootItem?.label);
    });
  });

  it('should be no flat tree (default)', () => {
    expect(element.querySelector('.si-tree-view-header')).toBeFalsy();
  });

  it('should be a grouped List', async () => {
    component.groupedList.set(true);
    await fixture.whenStable();
    expect(element.querySelector('.si-tree-view .si-tree-view-item-group')).toBeTruthy();
    expect(element.querySelector('.si-tree-view-li-item')).toBeFalsy();
  });

  it('should be no grouped List (default)', async () => {
    expect(element.querySelector('.si-tree-view .si-tree-view-item-group')).toBeFalsy();
    expect(element.querySelector('.si-tree-view-li-item')).toBeTruthy();
  });

  it('should show no dataFields (default)', () => {
    expect(element.querySelector('.si-tree-view-item-object-data #data-field-1')).toBeFalsy();
    expect(element.querySelector('.si-tree-view-item-object-data #data-field-2')).toBeFalsy();
  });

  it('should show dataField1', async () => {
    component.enableDataField1.set(true);
    await fixture.whenStable();
    expect(component.treeViewComponent().enableDataField1()).toBe(true);
    expect(element.querySelector('.si-tree-view-item-object-data-field-1')).toBeTruthy();
    expect(element.querySelector('.si-tree-view-item-object-data-field-1')).toHaveTextContent(
      'Root1DataField1'
    );
  });

  it('should show dataField2', async () => {
    component.enableDataField2.set(true);
    await fixture.whenStable();
    expect(component.treeViewComponent().enableDataField2()).toBe(true);
    expect(element.querySelector('.si-tree-view-item-object-data-field-2')).toBeTruthy();
    expect(element.querySelector('.si-tree-view-item-object-data-field-2')).toHaveTextContent(
      'Root1DataField2'
    );
  });

  it('should hide menu button', async () => {
    component.enableContextMenuButton.set(false);
    await fixture.whenStable();
    expect(component.treeViewComponent().enableContextMenuButton()).toBe(false);
    expect(
      element.querySelector('.si-tree-context-menu-btn .element-options-vertical')
    ).toBeFalsy();
  });

  it('should show menu button', async () => {
    component.contextMenuItems.set([{ label: 'Title', type: 'action', action: () => {} }]);
    component.enableContextMenuButton.set(true);
    await fixture.whenStable();
    expect(component.treeViewComponent().enableContextMenuButton()).toBe(true);
    expect(
      element.querySelector('.si-tree-context-menu-btn .element-options-vertical')
    ).toBeTruthy();
  });

  it('should hide state pipe', async () => {
    component.enableStateIndicator.set(false);
    await fixture.whenStable();
    expect(component.treeViewComponent().enableStateIndicator()).toBe(false);
    expect(element.querySelector('.si-tree-view-state-indicator')).toBeFalsy();
  });

  it('should show state pipe', async () => {
    component.enableStateIndicator.set(true);
    await fixture.whenStable();
    expect(component.treeViewComponent().enableStateIndicator()).toBe(true);
    expect(element.querySelector('.si-tree-view-state-indicator')).toBeTruthy();
    expect(
      debugElement.query(By.css('.si-tree-view-state-indicator')).styles['background-color']
    ).toBe('red');
  });

  it('should be not virtualized', async () => {
    component.isVirtualized.set(false);
    await fixture.whenStable();
    expect(element.querySelector('.si-tree-view > div + div + div')).toBeFalsy();
  });

  it('should render all items in DOM on expand with virtualization off', async () => {
    component.isVirtualized.set(false);
    component.expandCollapseAll.set(true);
    const root = createTreeItems(1);
    root[0].children = createTreeItems(99);
    component.items.set(root);
    await fixture.whenStable();
    expect(element.querySelectorAll('.si-tree-view-item')).toHaveLength(1);

    element
      .querySelectorAll('.si-tree-view-expand-collapse-container button')[0]
      .dispatchEvent(new Event('click'));

    expect(element.querySelectorAll('.si-tree-view-item')).toHaveLength(100);
  });

  it('should be virtualized', async () => {
    component.isVirtualized.set(true);
    await fixture.whenStable();
    expect(element.querySelector('.si-tree-view > div + div + div')).toBeTruthy();
  });

  it('should not show checkbox or option box', () => {
    expect(element.querySelector('.form-check-input')).toBeFalsy();
  });

  it('should show checkbox and check click', async () => {
    component.enableCheckbox.set(true);
    await fixture.whenStable();
    const input = element.querySelector<HTMLInputElement>('.form-check-input')!;
    expect(component.treeViewComponent().enableCheckbox()).toBe(true);
    expect(input.checked).toBeFalsy();

    input.click();
    expect(input.checked).toBeTruthy(); // state after click
  });

  it('should show checkbox and check click (inherited)', async () => {
    component.enableCheckbox.set(true);
    component.inheritChecked.set(true);
    component.folderStateStart.set(false);
    await fixture.whenStable();
    const input = element.querySelector<HTMLInputElement>('.form-check-input')!;
    expect(input.checked).toBeFalsy();
    expect(component.treeViewComponent().inheritChecked()).toBe(true);
    input.click();
    expect(input.checked).toBeTruthy();

    element.querySelector<HTMLElement>('.si-tree-view-li-item .element-down-2')!.click();
    expect(input.checked).toBeTruthy();
  });

  it('should show option box', async () => {
    component.enableOptionbox.set(true);
    await fixture.whenStable();
    const input = element.querySelector<HTMLInputElement>('.form-check-input')!;
    expect(component.treeViewComponent().enableOptionbox()).toBe(true);
    expect(input.checked).toBeFalsy();
    expect(input.type).toBe('radio');
  });

  it('should show option box and check click', async () => {
    component.enableOptionbox.set(true);
    component.folderStateStart.set(false);
    await fixture.whenStable();

    // Option boxes don't work on the first level. So expand the tree first
    debugElement
      .query(By.css('.si-tree-view-root-ul .si-tree-view-li-item .si-tree-view-item-toggle'))
      .nativeElement.click();
    await fixture.whenStable();
    const input = element.querySelector<HTMLInputElement>('.form-check-input')!;
    // Click on the now expanded optionbox. (Second item in the list)
    input.click();

    expect(input.checked).toBeTruthy();
  });

  it('item should toggle by click on collapse button', async () => {
    component.folderStateStart.set(false);
    await fixture.whenStable();
    debugElement
      .query(By.css('.si-tree-view-root-ul .si-tree-view-li-item .si-tree-view-item-toggle'))
      .nativeElement.click();

    const item = element.querySelectorAll('.si-tree-view-item')[1];
    expect(item.querySelector('.si-tree-view-item-object-data div')).toHaveTextContent('Milano');
  });

  it('item should be selected', async () => {
    component.enableSelection.set(true);
    await fixture.whenStable();

    expect(element.querySelector('.si-tree-view-li-item.si-tree-view-item-selected')).toBeTruthy();
  });

  it('should return folderStateStart true as default', () => {
    expect(component.folderStateStart()).toBe(true);
  });

  it('should call onFlatTreeNavigateUp', async () => {
    component.flatTree.set(true);
    // Use of <any> due to accessing protected member
    const spy = vi.spyOn(component.treeViewComponent() as any, 'onFlatTreeNavigateUp');
    await fixture.whenStable();
    expect(element.querySelectorAll('.si-tree-view-item-toggle').length).toBeGreaterThan(0);
    debugElement.queryAll(By.css('.si-tree-view-item-toggle'))[0].nativeElement.click();
    await fixture.whenStable();
    const item = element.querySelectorAll('.si-tree-view-item-toggle')[1];
    item.dispatchEvent(new Event('click'));
    await fixture.whenStable();
    expect(element.querySelectorAll('.si-tree-view-header-btn')).toHaveLength(2);
    element.querySelectorAll('.si-tree-view-header-btn')[1].dispatchEvent(new Event('click'));

    expect(spy).toHaveBeenCalled();
  });

  it('should call onFlatTreeNavigateHome', async () => {
    component.flatTree.set(true);
    // Use of <any> due to accessing protected member
    const spy = vi.spyOn(component.treeViewComponent() as any, 'onFlatTreeNavigateHome');
    await fixture.whenStable();
    debugElement.queryAll(By.css('.si-tree-view-header-btn'))[0].triggerEventHandler('click', null);
    await fixture.whenStable();

    expect(spy).toHaveBeenCalled();
  });

  it('should expand and collapse all items', async () => {
    component.expandCollapseAll.set(true);
    vi.spyOn(component.treeViewComponent(), 'expandAll');
    vi.spyOn(component.treeViewComponent(), 'collapseAll');

    await fixture.whenStable();
    element
      .querySelectorAll('.si-tree-view-expand-collapse-container button')[0]
      .dispatchEvent(new Event('click'));
    await fixture.whenStable();
    expect(component.treeViewComponent().expandAll).toHaveBeenCalled();

    element
      .querySelectorAll('.si-tree-view-expand-collapse-container button')[1]
      .dispatchEvent(new Event('click'));

    expect(component.treeViewComponent().collapseAll).toHaveBeenCalled();
  });

  it('should call item click', async () => {
    const treeViewComponent = component.treeViewComponent();
    vi.spyOn(treeViewComponent.treeItemClicked, 'emit');
    await fixture.whenStable();
    element.querySelector<HTMLElement>('.si-tree-view-item-object-data')!.click();

    expect(treeViewComponent.treeItemClicked.emit).toHaveBeenCalled();
  });

  it('should not call item click for tree item controls', async () => {
    component.enableCheckbox.set(true);
    const treeViewComponent = component.treeViewComponent();
    vi.spyOn(treeViewComponent.treeItemClicked, 'emit');
    await fixture.whenStable();

    const contextMenuButton = page.getByRole('button', { includeHidden: true }).element();
    await userEvent.click(element.querySelector<HTMLElement>('.si-tree-view-item-toggle')!);
    await userEvent.click(page.getByRole('checkbox', { name: 'Company1' }));
    await userEvent.click(contextMenuButton);

    expect(treeViewComponent.treeItemClicked.emit).not.toHaveBeenCalled();
  });

  it('should contain custom menu items', async () => {
    component.contextMenuItems.set([
      { label: 'Item one', type: 'action', action: () => alert('action one') },
      { label: 'Item two', type: 'action', action: () => alert('action two') }
    ]);
    await fixture.whenStable();
    element.querySelector<HTMLElement>('.si-tree-context-menu-btn')!.click();

    expect(document.querySelector<HTMLElement>('si-menu si-menu-item')).toHaveTextContent(
      'Item one'
    );
  });

  it('should allow returning menu items as observable with menu provider', async () => {
    component.enableContextMenuButton.set(true);
    const menuItems = new BehaviorSubject<MenuItem[]>([
      { label: 'Item one', type: 'action', action: () => alert('action one') }
    ]);

    component.contextMenuItems.set(() => {
      return menuItems;
    });
    await fixture.whenStable();
    element.querySelector<HTMLElement>('.si-tree-context-menu-btn')!.click();
    await fixture.whenStable();
    expect(document.querySelector<HTMLElement>('si-menu si-menu-item')).toHaveTextContent(
      'Item one'
    );
    menuItems.next([{ label: 'Item Updated', type: 'action', action: () => alert('action one') }]);
    await fixture.whenStable();
    expect(document.querySelector<HTMLElement>('si-menu si-menu-item')).toHaveTextContent(
      'Item Updated'
    );
  });

  describe('with context menu items', () => {
    beforeEach(async () => {
      component.contextMenuItems.set([
        { label: 'Item one', type: 'action', action: () => alert('action one') },
        {
          label: 'Item two',
          type: 'action',
          action: () => alert('action two')
        }
      ]);
      await fixture.whenStable();
    });

    it('should open on Shift + F10', async () => {
      element.querySelectorAll('si-tree-view-item')[0].dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'F10',
          shiftKey: true
        })
      );
      await vi.advanceTimersByTimeAsync(0);
      await fixture.whenStable();
      expect(document.querySelector<HTMLElement>('si-menu si-menu-item')).toHaveTextContent(
        'Item one'
      );
    });

    it('should open on context-menu button', async () => {
      element.querySelectorAll('si-tree-view-item')[0].dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ContextMenu'
        })
      );
      await vi.advanceTimersByTimeAsync(0);
      await fixture.whenStable();
      expect(document.querySelector<HTMLElement>('si-menu si-menu-item')).toHaveTextContent(
        'Item one'
      );
    });

    it('should open on context-menu event', async () => {
      element.querySelectorAll('si-tree-view-item')[0].dispatchEvent(new Event('contextmenu'));

      await vi.advanceTimersByTimeAsync(0);
      await fixture.whenStable();
      expect(document.querySelector<HTMLElement>('si-menu si-menu-item')).toHaveTextContent(
        'Item one'
      );
    });

    it('should keep context menu open on right click for non-selectable item', async () => {
      vi.useRealTimers();
      component.items.set([
        {
          label: 'Non-selectable item',
          selectable: false,
          state: 'leaf'
        }
      ]);
      await fixture.whenStable();

      const item = page.elementLocator(element).getByRole('treeitem', {
        name: 'Non-selectable item'
      });
      await userEvent.click(item, { button: 'right', delay: 20 });
      await fixture.whenStable();

      await expect.element(page.getByRole('menuitem', { name: 'Item one' })).toBeVisible();
    });

    it('should have only one context menu open at a time', async () => {
      // Open context menu of tree different items left one menu open
      component.items.set(createTreeItems(3));
      await fixture.whenStable();
      const items = element.querySelectorAll('si-tree-view-item');

      for (const i of Array.from(items)) {
        i.dispatchEvent(new Event('contextmenu'));

        await fixture.whenStable();
      }
    });

    it('should keep the context menu open when closing a submenu by click', async () => {
      const createMenuItems = (): MenuItemLegacy[] => [
        { title: 'Parent item', items: [{ title: 'Child item', disabled: true }] }
      ];
      const menuItems = new BehaviorSubject(createMenuItems());
      component.contextMenuItems.set(() => menuItems.pipe(map(() => createMenuItems())));
      await fixture.whenStable();

      await userEvent.click(element.querySelector<HTMLElement>('si-tree-view-item')!, {
        button: 'right'
      });
      await vi.advanceTimersByTimeAsync(0);
      await fixture.whenStable();

      const submenuTrigger = page.getByRole('menuitem', { name: 'Parent item' });
      // userEvent.click cannot be used here as its pointer sequence hover-opens the submenu and the
      // following click toggles it closed again
      (submenuTrigger.element() as HTMLElement).click();
      await fixture.whenStable();
      await expect.element(page.getByRole('menuitem', { name: 'Child item' })).toBeInTheDocument();

      menuItems.next(createMenuItems());
      await fixture.whenStable();
      await expect.element(page.getByRole('menuitem', { name: 'Child item' })).toBeInTheDocument();

      await userEvent.click(submenuTrigger);
      await fixture.whenStable();
      expect(page.getByRole('menuitem', { name: 'Child item' }).elements()).toHaveLength(0);
      await expect.element(submenuTrigger).toBeInTheDocument();
    });
  });

  it('should handle page size and pages virtualized', async () => {
    component.pageSize.set(5);
    component.pagesVirtualized.set(10);
    component.isVirtualized.set(true);
    component.items.set(createTreeItems(100));
    await fixture.whenStable();

    expect(element.querySelectorAll('si-tree-view-item')).toHaveLength(50);
  });

  it('should delete children on collapse', async () => {
    component.deleteChildrenOnCollapse.set(true);
    component.expandCollapseAll.set(true);
    await fixture.whenStable();

    expect(component.treeViewComponent().deleteChildrenOnCollapse()).toBe(true);

    element.querySelectorAll('.si-tree-view-item-toggle')[0].dispatchEvent(new Event('click'));
    element.querySelectorAll('.si-tree-view-item-toggle')[0].dispatchEvent(new Event('click'));
    expect(component.items()[0].children?.length).toBe(0);
  });

  it('should handle method treeItemsSelected', async () => {
    const treeViewComponent = component.treeViewComponent();
    vi.spyOn(treeViewComponent.treeItemsSelected, 'emit');
    component.enableSelection.set(true);
    await fixture.whenStable();
    element.querySelector<HTMLElement>('.si-tree-view-item-object-data')!.click();

    expect(treeViewComponent.treeItemsSelected.emit).toHaveBeenCalledWith([component.items()[0]]);
  });

  it('should handle refresh API', async () => {
    await fixture.whenStable();
    component.flatTree.set(true);
    expect(element.querySelectorAll('si-tree-view-item')).toHaveLength(1);

    component.items.set(createTreeItems(2));
    component.treeViewComponent().refresh();
    await fixture.whenStable();
    expect(element.querySelectorAll('si-tree-view-item')).toHaveLength(2);

    component.flatTree.set(false);
    component.items.set(createTreeItems(3));
    component.treeViewComponent().refresh();
    await fixture.whenStable();
    expect(element.querySelectorAll('si-tree-view-item')).toHaveLength(3);
  });

  it('should handle method scrollIntoView', async () => {
    component.items.set(createTreeItems(100));
    component.pageSize.set(10);
    component.pagesVirtualized.set(6);
    component.isVirtualized.set(true);
    await fixture.whenStable();
    expect(element.querySelector('.si-tree-view-root-ul')?.childElementCount).toBe(60);
    component.treeViewComponent().scrollItemIntoView(component.items()[99]);
    await fixture.whenStable();
    expect(
      element.querySelector(`.si-tree-view-root-ul
    si-tree-view-item:last-child .si-tree-view-item-object-data`)?.textContent
    ).toBe('Test100');
  });

  it('should handle loadChildren', async () => {
    component.items.set([
      {
        label: 'Company1',
        children: []
      }
    ]);
    vi.spyOn(component, 'loadChildren');
    await fixture.whenStable();
    element.querySelector('.si-tree-view-item-toggle')?.dispatchEvent(new Event('click'));

    expect(component.loadChildren).toHaveBeenCalledTimes(1);
  });

  it('should append nodes from dynamic loadChildren', async () => {
    component.items.set([
      {
        label: 'Company1',
        children: []
      }
    ]);
    vi.spyOn(component, 'loadChildren').mockImplementation((e: LoadChildrenEventArgs) =>
      e.callback(e.treeItem, [{ label: 'Loaded child' }])
    );
    await fixture.whenStable();
    element.querySelector('.si-tree-view-item-toggle')?.dispatchEvent(new Event('click'));
    await fixture.whenStable();
    const lastItem = Array.from(element.querySelectorAll<HTMLElement>('si-tree-view-item')).at(-1);
    expect(lastItem?.innerText.trim()).toBe('Loaded child');
  });

  it('should handle showTreeItem', async () => {
    component.items.set(createTreeItems(1));
    component.items.update(items => {
      items[0].children = createTreeItems(1);
      items[0].children[0].children = [{ parent: items[0].children[0] }];
      items[0].children[0].children[0].children = [{ parent: items[0].children[0].children[0] }];
      return [...items];
    });

    const treeViewComponent = component.treeViewComponent();
    vi.spyOn(treeViewComponent, 'expandTreeItem');

    treeViewComponent.showTreeItem(component.items()[0].children![0].children![0].children![0]);
    await fixture.whenStable();

    expect(treeViewComponent.expandTreeItem).toHaveBeenCalledWith(
      component.items()[0].children![0].children![0]
    );
  });

  it('should handle scroll', async () => {
    component.items.set(createTreeItems(100));
    await fixture.whenStable();
    expect(element.querySelectorAll('si-tree-view-item')).toHaveLength(60);

    element.querySelector('.si-tree-view')?.scroll(0, 5000);
    await fixture.whenStable();

    element.querySelector('.si-tree-view')?.dispatchEvent(new Event('scroll'));
    element.querySelector('.si-tree-view')?.scroll(0, 0);
    element.querySelector('.si-tree-view')?.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();
    expect(element.querySelectorAll('si-tree-view-item')).toHaveLength(60);
  });

  it('should handle scroll with grouped list', async () => {
    component.items.set(createTreeItems(1000));
    await fixture.whenStable();

    component.isVirtualized.set(true);
    component.groupedList.set(true);
    await fixture.whenStable();
    element.querySelector('.si-tree-view')?.scroll(0, 5000);
    element.querySelector('.si-tree-view')?.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();
    expect(component.treeViewComponent().groupedList()).toBe(true);
    expect(element.querySelectorAll('si-tree-view-item')).toHaveLength(60);

    element.querySelector('.si-tree-view')?.scroll(0, 0);
    element.querySelector('.si-tree-view')?.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();
    expect(element.querySelectorAll('si-tree-view-item')).toHaveLength(60);
  });

  it('should auto scroll if children not visible when node is expanded', async () => {
    component.items.set(createTreeItems(100));
    component.folderStateStart.set(false);
    element.style.height = '100%';
    await fixture.whenStable();
    const itemHeight =
      (element.querySelector('si-tree-view-item')?.getBoundingClientRect().height ?? 40) + 8;
    const lastVisibleNode =
      Math.floor(
        (element.getBoundingClientRect().height - element.getBoundingClientRect().top) / itemHeight
      ) - 1;
    component.items.update(items => {
      items[lastVisibleNode] = {
        ...items[lastVisibleNode],
        children: createTreeItems(10),
        state: 'collapsed'
      };
      items[lastVisibleNode + 1] = {
        ...items[lastVisibleNode + 1],
        children: createTreeItems(10),
        state: 'collapsed'
      };
      return [...items];
    });
    await vi.advanceTimersByTimeAsync(0);
    using scrollObserver = vi.spyOn(window.IntersectionObserver.prototype, 'observe');
    const nextNode = debugElement.queryAll(By.css('.si-tree-view-item-toggle'))[
      lastVisibleNode + 1
    ];
    debugElement
      .queryAll(By.css('.si-tree-view-item-toggle'))
      [lastVisibleNode].nativeElement.click();

    nextNode.nativeElement.click();
    await vi.advanceTimersByTimeAsync(0);
    expect(scrollObserver).toHaveBeenCalled();
  });

  it('should trigger item height calculation', async () => {
    expect(component.treeViewComponent().compactMode()).toBeFalsy();
    component.compactMode.set(true);
    const spy = vi.spyOn(getHeightService(), 'updateItemHeight');
    await fixture.whenStable();
    expect(spy).toHaveBeenCalled();
  });

  it('should update tree height on class changes', async () => {
    component.enableDataField1.set(false);
    await fixture.whenStable();
    // Ensure we are in the right state and the tree is already rendered
    expect(getHeightService().itemHeight).toBeGreaterThan(24);

    component.smallSize.set(true);
    await fixture.whenStable();

    expect(getHeightService().itemHeight).toBeCloseTo(24, 0);
  });

  it('should not reduce pageSize when tree dimensions are reduced', () => {
    const previous = component.treeViewComponent().pageSize;
    // @ts-expect-error updatePageSize should not expose as a public method
    component.treeViewComponent().updatePageSize({ width: 100, height: 40 });
    expect(component.treeViewComponent().pageSize).toBe(previous);
  });

  describe('with multi selection enabled', () => {
    beforeEach(async () => {
      component.singleSelectMode.set(false);
      component.enableSelection.set(true);
      component.items.set(createTreeItems(10));
      await fixture.whenStable();
    });

    it('should select multiple items', async () => {
      component.selectedItem.set([
        component.items()[0],
        component.items()[1],
        component.items()[2]
      ]);
      vi.runAllTimers();
      await fixture.whenStable();
      expect(
        element.querySelectorAll('.si-tree-view-li-item.si-tree-view-item-selected')
      ).toHaveLength(3);
    });

    it('should handle selectedItem changes', async () => {
      component.selectedItem.set([
        component.items()[0],
        component.items()[1],
        component.items()[2]
      ]);
      vi.runAllTimers();
      await fixture.whenStable();
      expect(
        element.querySelectorAll('.si-tree-view-li-item.si-tree-view-item-selected')
      ).toHaveLength(3);

      component.selectedItem.set(undefined);
      await fixture.whenStable();

      expect(
        element.querySelectorAll('.si-tree-view-li-item.si-tree-view-item-selected')
      ).toHaveLength(0);
    });

    it('should select all items on click', async () => {
      component.selectedItem.set([component.items()[0]]);
      await fixture.whenStable();

      const lastItem = Array.from(
        element.querySelectorAll<HTMLElement>('.si-tree-view-item-object-data')
      ).at(-1)!;
      const eventData = { 'view': window, 'bubbles': true, 'shiftKey': true };
      lastItem.dispatchEvent(new MouseEvent('mousedown', eventData));
      lastItem.dispatchEvent(new MouseEvent('click', eventData));
      await fixture.whenStable();

      expect(
        element.querySelectorAll('.si-tree-view-li-item.si-tree-view-item-selected')
      ).toHaveLength(component.items().length);
    });

    it('should emit selection on keyup shift', async () => {
      const treeViewComponent = component.treeViewComponent();
      vi.spyOn(treeViewComponent.treeItemsSelected, 'emit');
      const firstItem = Array.from(
        element.querySelectorAll<HTMLElement>('.si-tree-view-item-object-data')
      ).at(0)!;
      firstItem.dispatchEvent(
        new MouseEvent('click', {
          'view': window,
          'bubbles': true,
          'shiftKey': true
        })
      );

      document.dispatchEvent(
        new KeyboardEvent('keyup', {
          key: 'Shift'
        })
      );
      await fixture.whenStable();

      expect(treeViewComponent.treeItemsSelected.emit).toHaveBeenCalledWith([component.items()[0]]);
    });

    it('should append to selected items on click', async () => {
      component.selectedItem.set([component.items()[0]]);
      await fixture.whenStable();

      const lastItem = Array.from(
        element.querySelectorAll<HTMLElement>('.si-tree-view-item-object-data')
      ).at(-1)!;
      lastItem.dispatchEvent(
        new MouseEvent('click', {
          'view': window,
          'bubbles': true,
          'ctrlKey': true
        })
      );
      await fixture.whenStable();

      expect(
        element.querySelectorAll('.si-tree-view-li-item.si-tree-view-item-selected')
      ).toHaveLength(2);
    });

    it('should deselect item on click', async () => {
      component.selectedItem.set([component.items()[0], component.items()[1]]);
      await fixture.whenStable();

      const firstItem = Array.from(
        element.querySelectorAll<HTMLElement>('.si-tree-view-item-object-data')
      ).at(0)!;
      firstItem.dispatchEvent(
        new MouseEvent('click', {
          'view': window,
          'bubbles': true,
          'ctrlKey': true
        })
      );
      await fixture.whenStable();

      expect(
        element.querySelectorAll('.si-tree-view-li-item.si-tree-view-item-selected')
      ).toHaveLength(1);
    });

    it('should emit selection on keyup control', async () => {
      const treeViewComponent = component.treeViewComponent();
      vi.spyOn(treeViewComponent.treeItemsSelected, 'emit');
      const firstItem = Array.from(
        element.querySelectorAll<HTMLElement>('.si-tree-view-item-object-data')
      ).at(0)!;
      firstItem.dispatchEvent(
        new MouseEvent('click', {
          'view': window,
          'bubbles': true,
          'ctrlKey': true
        })
      );
      document.dispatchEvent(
        new KeyboardEvent('keyup', {
          key: 'Control'
        })
      );
      await fixture.whenStable();

      expect(treeViewComponent.treeItemsSelected.emit).toHaveBeenCalledWith([component.items()[0]]);
    });
  });

  it('default should be enableIcon', () => {
    expect(component.treeViewComponent().enableIcon()).toBe(true);
  });

  describe('with icons', () => {
    beforeEach(async () => {
      component.items.set(createTreeItems(10, { icon: 'sample-icon', selected: true }));
      await fixture.whenStable();
    });

    it('should display icons', () => {
      expect(element.querySelectorAll('si-icon.si-tree-view-item-icon')).toHaveLength(10);
    });

    it('should hide icons', async () => {
      component.enableIcon.set(false);
      await fixture.whenStable();
      expect(element.querySelectorAll('si-icon.si-tree-view-item-icon')).toHaveLength(0);
    });
  });

  describe('with keyboard', () => {
    beforeEach(async () => {
      const tree = createTreeItems(5, { state: 'collapsed' });
      tree.forEach(i => (i.children = [{ label: `child ${i.label}`, parent: i }]));
      tree[2].state = 'expanded';
      component.items.set(tree);
      await fixture.whenStable();
    });

    it('should emit second item as clicked and selected on enter', () => {
      const treeViewComponent = component.treeViewComponent();
      vi.spyOn(treeViewComponent.treeItemClicked, 'emit');
      vi.spyOn(treeViewComponent.treeItemsSelected, 'emit');

      const secondItem = Array.from(element.querySelectorAll<HTMLElement>('si-tree-view-item')).at(
        1
      )!;
      secondItem.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true
        })
      );

      expect(treeViewComponent.treeItemClicked.emit).toHaveBeenCalled();
      expect(treeViewComponent.treeItemsSelected.emit).toHaveBeenCalledWith([component.items()[1]]);
    });

    it('should select the item and prevent scrolling on space', () => {
      const treeViewComponent = component.treeViewComponent();
      vi.spyOn(treeViewComponent.treeItemClicked, 'emit');
      vi.spyOn(treeViewComponent.treeItemsSelected, 'emit');

      const secondItem = Array.from(element.querySelectorAll<HTMLElement>('si-tree-view-item')).at(
        1
      )!;
      const space = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
      secondItem.dispatchEvent(space);

      expect(space.defaultPrevented).toBe(true);
      expect(treeViewComponent.treeItemClicked.emit).toHaveBeenCalled();
      expect(treeViewComponent.treeItemsSelected.emit).toHaveBeenCalledWith([component.items()[1]]);
    });

    it('should expand node on keydown ArrowRight', () => {
      const treeViewComponent = component.treeViewComponent();
      vi.spyOn(treeViewComponent.treeItemFolderClicked, 'emit');
      vi.spyOn(treeViewComponent.treeItemFolderStateChanged, 'emit');

      const secondItem = Array.from(element.querySelectorAll<HTMLElement>('si-tree-view-item')).at(
        1
      )!;
      secondItem.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          bubbles: true
        })
      );

      expect(treeViewComponent.treeItemFolderClicked.emit).toHaveBeenCalled();
      expect(treeViewComponent.treeItemFolderStateChanged.emit).toHaveBeenCalled();
      expect(component.items()[1].state).toBe('expanded');
    });

    it('should jump into expanded node on keydown ArrowRight', () => {
      const treeViewComponent = component.treeViewComponent();
      vi.spyOn(treeViewComponent.treeItemsSelected, 'emit');

      const firstItem = element.querySelector<HTMLElement>('si-tree-view-item')!;

      firstItem.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          bubbles: true
        })
      );

      firstItem.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          bubbles: true
        })
      );

      document.activeElement?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true
        })
      );

      expect(treeViewComponent.treeItemsSelected.emit).toHaveBeenCalledWith([
        component.items()[0].children![0]
      ]);
    });

    it('should collapse node on keydown ArrowLeft', () => {
      const treeViewComponent = component.treeViewComponent();
      vi.spyOn(treeViewComponent.treeItemFolderClicked, 'emit');
      vi.spyOn(treeViewComponent.treeItemFolderStateChanged, 'emit');

      const secondItem = Array.from(element.querySelectorAll<HTMLElement>('si-tree-view-item')).at(
        2
      )!;
      secondItem.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowLeft',
          bubbles: true
        })
      );

      expect(treeViewComponent.treeItemFolderClicked.emit).toHaveBeenCalled();
      expect(treeViewComponent.treeItemFolderStateChanged.emit).toHaveBeenCalled();
      expect(component.items()[1].state).toBe('collapsed');
    });

    it('should jump out of node on keydown ArrowLeft', async () => {
      const treeViewComponent = component.treeViewComponent();
      vi.spyOn(treeViewComponent.treeItemsSelected, 'emit');

      const firstItem = element.querySelector<HTMLElement>('si-tree-view-item')!;
      firstItem.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          bubbles: true
        })
      );
      await fixture.whenStable();
      const childItem = Array.from(element.querySelectorAll<HTMLElement>('si-tree-view-item')).at(
        1
      )!;
      childItem.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowLeft',
          bubbles: true
        })
      );
      await fixture.whenStable();
      document.activeElement?.closest('si-tree-view-item')?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true
        })
      );

      expect(treeViewComponent.treeItemsSelected.emit).toHaveBeenCalledWith([component.items()[0]]);
    });

    describe('with checkbox', () => {
      beforeEach(async () => {
        component.enableCheckbox.set(true);
        await fixture.whenStable();
      });

      it('should emit checkbox clicked on keydown Space', () => {
        const treeViewComponent = component.treeViewComponent();
        vi.spyOn(treeViewComponent.treeItemCheckboxClicked, 'emit');

        const childItemTest3 = Array.from(
          element.querySelectorAll<HTMLElement>('si-tree-view-item')
        ).at(3)!;
        childItemTest3.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Space',
            bubbles: true
          })
        );

        expect(treeViewComponent.treeItemCheckboxClicked.emit).toHaveBeenCalled();
      });

      it('should show checkbox for all items', async () => {
        component.updateItems([
          {
            label: 'Root 1',
            state: 'expanded',
            children: [
              { label: 'R1-C1', state: 'expanded', children: [{ label: 'R1-C1-C1' }] },
              { label: 'R1-C2', state: 'expanded', children: [{ label: 'R1-C2-C1' }] },
              { label: 'R1-C3', state: 'expanded', children: [{ label: 'R1-C3-C1' }] }
            ]
          },
          {
            label: 'Root 2',
            state: 'expanded',
            children: [
              { label: 'R2-C1', state: 'expanded', children: [{ label: 'R2-C1-C1' }] },
              { label: 'R2-C2', state: 'expanded', children: [{ label: 'R2-C2-C1' }] },
              { label: 'R2-C3', state: 'expanded', children: [{ label: 'R2-C3-C1' }] }
            ]
          }
        ]);
        await fixture.whenStable();

        const actualItems = Array.from(
          element.querySelectorAll<HTMLElement>('si-tree-view-item input.form-check-input')
        );

        expect(actualItems).toHaveLength(14);
      });
    });

    describe('with option box', () => {
      beforeEach(async () => {
        component.enableOptionbox.set(true);
        await fixture.whenStable();
      });

      it('should emit checkbox clicked on keydown Space', () => {
        const treeViewComponent = component.treeViewComponent();
        vi.spyOn(treeViewComponent.treeItemCheckboxClicked, 'emit');

        const childItemTest3 = Array.from(
          element.querySelectorAll<HTMLElement>('si-tree-view-item')
        ).at(3)!;
        childItemTest3.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Space',
            bubbles: true
          })
        );

        expect(treeViewComponent.treeItemCheckboxClicked.emit).toHaveBeenCalled();
      });
    });

    describe('with flat tree', () => {
      beforeEach(async () => {
        component.flatTree.set(true);
        await fixture.whenStable();
      });

      it('should jump into node on keydown ArrowRight', async () => {
        const treeViewComponent = component.treeViewComponent();
        vi.spyOn(treeViewComponent.treeItemsSelected, 'emit');

        const firstItem = element.querySelector<HTMLElement>('si-tree-view-item')!;

        firstItem.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'ArrowRight',
            bubbles: true
          })
        );
        await vi.advanceTimersByTimeAsync(0);

        document.activeElement?.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Enter',
            bubbles: true
          })
        );
        await vi.advanceTimersByTimeAsync(0);

        expect(treeViewComponent.treeItemsSelected.emit).toHaveBeenCalledWith([
          component.items()[0].children![0]
        ]);
      });

      it('should jump out of node on keydown ArrowLeft', async () => {
        const treeViewComponent = component.treeViewComponent();
        vi.spyOn(treeViewComponent.treeItemsSelected, 'emit');

        const firstItem = element.querySelector<HTMLElement>('si-tree-view-item')!;
        firstItem.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'ArrowRight',
            bubbles: true
          })
        );
        await vi.advanceTimersByTimeAsync(0);

        document.activeElement?.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'ArrowLeft',
            bubbles: true
          })
        );
        await vi.advanceTimersByTimeAsync(0);

        document.activeElement?.closest('si-tree-view-item')?.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Enter',
            bubbles: true
          })
        );
        await vi.advanceTimersByTimeAsync(0);

        expect(treeViewComponent.treeItemsSelected.emit).toHaveBeenCalledWith([
          component.items()[0]
        ]);
      });
    });
  });

  describe('with addChildItems', () => {
    beforeEach(async () => {
      component.items.update(items => {
        items[0].state = 'expanded';
        return [...items];
      });
      await fixture.whenStable();
    });

    it('should dynamically add items to root', async () => {
      component
        .treeViewComponent()
        .addChildItems([{ label: 'New root', dataField1: 'Data field', icon: 'element-project' }]);
      await fixture.whenStable();

      const items = Array.from(element.querySelectorAll<HTMLElement>('si-tree-view-item'));
      expect(items).toHaveLength(4);
      expect(items.at(-1)?.innerText.trim()).toContain('New root');
    });

    it('should dynamically add items with children to root', async () => {
      const children = [{ label: 'dynamic child 1' }, { label: 'dynamic child 2' }];
      component.treeViewComponent().addChildItems([
        {
          label: 'New root',
          dataField1: 'data field',
          icon: 'element-project',
          state: 'expanded',
          children
        }
      ]);
      await fixture.whenStable();

      const items = Array.from(element.querySelectorAll<HTMLElement>('si-tree-view-item'));
      expect(items).toHaveLength(6);
      expect(items.at(-2)?.innerText.trim()).toContain('dynamic child 1');
      expect(items.at(-1)?.innerText.trim()).toContain('dynamic child 2');
    });

    it('should dynamically add child items to given node', async () => {
      const children = [{ label: 'dynamic child 1' }, { label: 'dynamic child 2' }];
      component.treeViewComponent().addChildItems(
        [
          {
            label: 'extra node',
            dataField1: 'data field',
            state: 'expanded',
            children
          }
        ],
        component.items()[0]
      );
      await fixture.whenStable();

      const items = Array.from(element.querySelectorAll<HTMLElement>('si-tree-view-item'));
      expect(items).toHaveLength(6);
      expect(items.at(-3)?.innerText.trim()).toContain('extra node');
      expect(items.at(-2)?.innerText.trim()).toContain('dynamic child 1');
      expect(items.at(-1)?.innerText.trim()).toContain('dynamic child 2');
    });
  });

  describe('with expandOnClick', () => {
    beforeEach(async () => {
      component.expandOnClick.set(true);
      const tree = createTreeItems(3, { state: 'collapsed' });
      tree.forEach(i => (i.children = [{ label: `child ${i.label}`, parent: i }]));
      tree[1].state = 'expanded';
      tree[2].selectable = false;
      component.items.set(tree);
      await fixture.whenStable();
    });

    it('should expand item', async () => {
      const treeViewComponent = component.treeViewComponent();
      vi.spyOn(treeViewComponent.treeItemFolderStateChanged, 'emit');

      const collapsedItem = Array.from(
        element.querySelectorAll<HTMLElement>('si-tree-view-item .si-tree-view-li-item')
      ).at(0)!;
      collapsedItem.click();

      expect(component.items()[0].state).toBe('expanded');
      expect(treeViewComponent.treeItemFolderStateChanged.emit).toHaveBeenCalled();
    });

    it('should only toggle through the folder control when it is clicked', () => {
      const treeViewComponent = component.treeViewComponent();
      vi.spyOn(treeViewComponent.treeItemClicked, 'emit');
      vi.spyOn(treeViewComponent.treeItemFolderStateChanged, 'emit');

      element.querySelector<HTMLElement>('.si-tree-view-item-toggle')!.click();

      expect(component.items()[0].state).toBe('expanded');
      expect(treeViewComponent.treeItemFolderStateChanged.emit).toHaveBeenCalledTimes(1);
      expect(treeViewComponent.treeItemClicked.emit).not.toHaveBeenCalled();
    });

    it('should collapse node', () => {
      const treeViewComponent = component.treeViewComponent();
      vi.spyOn(treeViewComponent.treeItemFolderStateChanged, 'emit');

      const expandedItem = Array.from(
        element.querySelectorAll<HTMLElement>('si-tree-view-item .si-tree-view-item-object-data')
      ).at(1)!;
      // First click to activate the node
      expandedItem.click();

      // Second click to collapse the node
      expandedItem.click();

      expect(component.items()[0].state).toBe('collapsed');
      expect(treeViewComponent.treeItemFolderStateChanged.emit).toHaveBeenCalled();
    });

    it('should not toggle state when not selectable', () => {
      const treeViewComponent = component.treeViewComponent();
      vi.spyOn(treeViewComponent.treeItemFolderStateChanged, 'emit');

      const collapsedNotSelectableItem = Array.from(
        element.querySelectorAll<HTMLElement>(
          'si-tree-view-item .si-tree-view-item-not-selectable .si-tree-view-item-object-data'
        )
      ).at(0)!;
      collapsedNotSelectableItem.click();

      expect(component.items()[0].state).toBe('collapsed');
      expect(treeViewComponent.treeItemFolderStateChanged.emit).not.toHaveBeenCalled();
    });

    it('should not toggle state on flatTree', async () => {
      component.flatTree.set(true);
      await fixture.whenStable();
      const treeViewComponent = component.treeViewComponent();
      vi.spyOn(treeViewComponent.treeItemFolderStateChanged, 'emit');

      const collapsedItem = Array.from(
        element.querySelectorAll<HTMLElement>('si-tree-view-item .si-tree-view-item-object-data')
      ).at(0)!;
      collapsedItem.click();

      expect(component.items()[0].state).toBe('collapsed');
      expect(treeViewComponent.treeItemFolderStateChanged.emit).not.toHaveBeenCalled();
    });
  });

  describe('with display none', () => {
    beforeEach(() => {
      component.style.set('display: none');
    });

    it('should not update pageSize when item height is 0', async () => {
      const oldPageSize = component.treeViewComponent().pageSize();
      await fixture.whenStable();
      const tree = element.querySelector<HTMLElement>('si-tree-view')!;
      tree.style.height = '100px';
      expect(component.treeViewComponent().pageSize()).toBe(oldPageSize);
    });
  });
});

describe('SiTreeViewComponent stickyAncestors', () => {
  const createDeepTree = (): TreeItem[] => [
    {
      label: 'Campus North',
      icon: 'element-project',
      state: 'expanded',
      children: [
        {
          label: 'Building A',
          icon: 'element-plant',
          state: 'expanded',
          children: [
            {
              label: 'Floor 02',
              icon: 'element-plant',
              state: 'expanded',
              children: [
                {
                  label: 'Zone C',
                  icon: 'element-plant',
                  state: 'expanded',
                  children: [
                    {
                      label: 'East wing',
                      icon: 'element-plant',
                      state: 'expanded',
                      children: Array.from({ length: 12 }, (_, idx) => ({
                        label: `Sensor ${idx + 1}`,
                        state: 'leaf'
                      }))
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      label: 'Campus South',
      icon: 'element-project',
      state: 'expanded',
      children: Array.from({ length: 8 }, (_, idx) => ({
        label: `South Building ${idx + 1}`,
        state: 'leaf'
      }))
    }
  ];

  const getScroller = (treeFixture: ComponentFixture<SiTreeViewComponent>): HTMLElement =>
    (treeFixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.si-tree-view')!;

  const scrollTree = async (
    treeFixture: ComponentFixture<SiTreeViewComponent>,
    scrollTop: number
  ): Promise<void> => {
    const scroller = getScroller(treeFixture);
    scroller.scrollTop = scrollTop;
    scroller.dispatchEvent(new Event('scroll'));
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    await treeFixture.whenStable();
  };

  /**
   * Scrolls the row with the given label to the given distance below the top of the viewport,
   * by default right below the highest header, so that it is the first visible row.
   */
  const scrollToRow = async (
    treeFixture: ComponentFixture<SiTreeViewComponent>,
    label: string,
    headerHeight?: number
  ): Promise<void> => {
    const scroller = getScroller(treeFixture);
    const row = page.elementLocator(scroller).getByRole('treeitem', { name: label, exact: true });
    while (!row.query()) {
      await scrollTree(treeFixture, scroller.scrollTop + scroller.clientHeight);
    }
    const offset = (): number =>
      row.element().getBoundingClientRect().top - scroller.getBoundingClientRect().top;
    // Scrolled to the top first, the row brings up the header covering the rows above it.
    await scrollTree(treeFixture, scroller.scrollTop + offset());
    headerHeight ??= parseFloat(getComputedStyle(scroller).scrollPaddingBlockStart);
    await scrollTree(treeFixture, scroller.scrollTop + offset() - headerHeight);
  };

  const createTree = async (options?: {
    stickyAncestors?: boolean;
    enableSelection?: boolean;
    isVirtualized?: boolean;
    flatTree?: boolean;
    groupedList?: boolean;
    onClicked?: (item: TreeItem) => void;
    onSelected?: (items: TreeItem[]) => void;
  }): Promise<ComponentFixture<SiTreeViewComponent>> => {
    const items = signal<TreeItem[]>([]);
    const stickyAncestors = signal(options?.stickyAncestors ?? true);
    const enableSelection = signal(options?.enableSelection ?? true);
    const isVirtualized = signal(options?.isVirtualized ?? true);
    const flatTree = signal(options?.flatTree ?? false);
    const groupedList = signal(options?.groupedList ?? false);

    const treeFixture = TestBed.createComponent(SiTreeViewComponent, {
      bindings: [
        inputBinding('items', items),
        inputBinding('stickyAncestors', stickyAncestors),
        inputBinding('enableSelection', enableSelection),
        inputBinding('singleSelectMode', signal(true)),
        inputBinding('isVirtualized', isVirtualized),
        inputBinding('flatTree', flatTree),
        inputBinding('groupedList', groupedList),
        ...(options?.onClicked ? [outputBinding('treeItemClicked', options.onClicked)] : []),
        ...(options?.onSelected ? [outputBinding('treeItemsSelected', options.onSelected)] : [])
      ]
    });
    const host = treeFixture.nativeElement as HTMLElement;
    host.style.height = '240px';
    host.style.width = '300px';
    await treeFixture.whenStable();
    items.set(createDeepTree());
    await treeFixture.whenStable();
    await expect.element(page.elementLocator(host).getByRole('treeitem').first()).toBeVisible();
    return treeFixture;
  };

  it('should not render sticky header at top, when disabled, or in flatTree/groupedList mode', async () => {
    const treeFixture = await createTree({ stickyAncestors: true });
    const container = page.elementLocator(treeFixture.nativeElement);
    const nav = container.getByRole('navigation', { name: 'Ancestors of visible items' });

    await expect.element(nav).not.toBeInTheDocument();
    await scrollTree(treeFixture, 4);
    await expect.element(nav).not.toBeInTheDocument();

    const flatFixture = await createTree({ stickyAncestors: true, flatTree: true });
    await scrollTree(flatFixture, 120);
    await expect
      .element(page.elementLocator(flatFixture.nativeElement).getByRole('navigation'))
      .not.toBeInTheDocument();

    const groupedFixture = await createTree({ stickyAncestors: true, groupedList: true });
    await scrollTree(groupedFixture, 120);
    await expect
      .element(page.elementLocator(groupedFixture.nativeElement).getByRole('navigation'))
      .not.toBeInTheDocument();
  });

  it('should transition through root-only, 1-level, 2-level, and 3+-level variants with overflow menu', async () => {
    const treeFixture = await createTree({ stickyAncestors: true });
    const container = page.elementLocator(treeFixture.nativeElement);
    const nav = container.getByRole('navigation', { name: 'Ancestors of visible items' });

    // Floor 02 first visible -> 1 level (Building A)
    await scrollToRow(treeFixture, 'Floor 02');
    await expect.element(nav.getByRole('button', { name: 'Campus North' })).toBeVisible();
    await expect
      .element(nav.getByRole('button', { name: 'Building A' }))
      .toHaveAttribute('aria-current', 'true');

    // Zone C first visible -> 2 levels (Building A > Floor 02)
    await scrollToRow(treeFixture, 'Zone C');
    await expect.element(nav.getByRole('button', { name: 'Building A' })).toBeVisible();
    await expect
      .element(nav.getByRole('button', { name: 'Floor 02' }))
      .toHaveAttribute('aria-current', 'true');

    // Sensor 3 first visible -> 3+ levels (Building A > ... > East wing)
    await scrollToRow(treeFixture, 'Sensor 3');
    await expect.element(nav.getByRole('button', { name: 'Building A' })).toBeVisible();
    await expect
      .element(nav.getByRole('button', { name: 'East wing' }))
      .toHaveAttribute('aria-current', 'true');

    // Open ... menu -> lists hidden ancestors outermost to innermost
    const ellipsisBtn = nav.getByRole('button', { name: 'Hidden ancestor levels' });
    await userEvent.click(ellipsisBtn);
    const menuItems = page.getByRole('menuitem');
    await expect.element(menuItems.nth(0)).toHaveTextContent('Floor 02');
    await expect.element(menuItems.nth(1)).toHaveTextContent('Zone C');

    // A child of a root first visible -> root only. Changing the path closes the open menu.
    await scrollToRow(treeFixture, 'South Building 4');
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
    await expect
      .element(nav.getByRole('button', { name: 'Campus South' }))
      .toHaveAttribute('aria-current', 'true');
    expect(nav.getByRole('button').elements()).toHaveLength(1);
  });

  it('should hide header when scrolling to a subsequent root node', async () => {
    const treeFixture = await createTree({ stickyAncestors: true });
    const container = page.elementLocator(treeFixture.nativeElement);
    const nav = container.getByRole('navigation', { name: 'Ancestors of visible items' });

    await scrollToRow(treeFixture, 'Sensor 3');
    await expect.element(nav).toBeVisible();

    // A root has no header above it.
    await scrollToRow(treeFixture, 'Campus South', 0);
    expect(getScroller(treeFixture).scrollTop).toBeGreaterThan(0);
    await expect.element(nav).not.toBeInTheDocument();
  });

  it('should keep ArrowDown on the overflow trigger in the ancestor menu', async () => {
    const treeFixture = await createTree();
    const nav = page.elementLocator(treeFixture.nativeElement).getByRole('navigation');
    await scrollToRow(treeFixture, 'Sensor 3');
    const trigger = nav.getByRole('button', { name: 'Hidden ancestor levels' });
    trigger.element().focus();
    await userEvent.keyboard('{ArrowDown}');

    await expect.element(page.getByRole('menuitem', { name: 'Floor 02' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect.element(trigger).toHaveFocus();
  });

  it('should scroll to, focus, and select an ancestor clicked in the header or overflow menu', async () => {
    const clicked: TreeItem[] = [];
    const selected: TreeItem[][] = [];
    const treeFixture = await createTree({
      stickyAncestors: true,
      enableSelection: true,
      onClicked: item => clicked.push(item),
      onSelected: items => selected.push(items)
    });
    const container = page.elementLocator(treeFixture.nativeElement);
    const nav = container.getByRole('navigation', { name: 'Ancestors of visible items' });
    const scroller = getScroller(treeFixture);

    await scrollToRow(treeFixture, 'Sensor 3');
    const scrollTop = scroller.scrollTop;
    await userEvent.click(nav.getByRole('button', { name: 'Hidden ancestor levels' }));
    await userEvent.click(page.getByRole('menuitem', { name: 'Floor 02' }));
    await treeFixture.whenStable();

    expect(clicked.at(-1)?.label).toBe('Floor 02');
    expect(selected.at(-1)?.map(i => i.label)).toEqual(['Floor 02']);
    await expect.poll(() => scroller.scrollTop).toBeLessThan(scrollTop);

    // Click root row -> scrolls back to 0 and selects root
    await scrollToRow(treeFixture, 'Sensor 3');
    await userEvent.click(nav.getByRole('button', { name: 'Campus North' }));
    await treeFixture.whenStable();

    expect(clicked.at(-1)?.label).toBe('Campus North');
    expect(selected.at(-1)?.map(i => i.label)).toEqual(['Campus North']);
    await expect.poll(() => scroller.scrollTop).toBe(0);
  });

  it('should navigate to an ancestor that is virtualized away', async () => {
    const treeFixture = await createTree({ stickyAncestors: true });
    const tree = treeFixture.componentInstance;
    const container = page.elementLocator(treeFixture.nativeElement);
    const nav = container.getByRole('navigation', { name: 'Ancestors of visible items' });
    const buildingA = container.getByRole('treeitem', { name: 'Building A' });

    const eastWing = tree.items()[0].children![0].children![0].children![0].children![0];
    tree.addChildItems(
      Array.from({ length: 300 }, (_, idx) => ({ label: `Meter ${idx + 1}`, state: 'leaf' })),
      eastWing
    );
    await treeFixture.whenStable();
    await scrollTree(treeFixture, getScroller(treeFixture).scrollHeight / 2);
    await expect.element(buildingA).not.toBeInTheDocument();

    await userEvent.click(nav.getByRole('button', { name: 'Building A' }));

    await expect.element(buildingA).toHaveFocus();
    // The row sits right below the header, which only pins the parent of Building A there.
    await expect
      .poll(
        () =>
          buildingA.element().getBoundingClientRect().top -
          nav.element().getBoundingClientRect().bottom
      )
      .toBe(0);
    await expect.element(nav.getByRole('button')).toHaveTextContent('Campus North');
  });

  it('should scroll items into view below the header', async () => {
    const treeFixture = await createTree({ stickyAncestors: true });
    const tree = treeFixture.componentInstance;
    const container = page.elementLocator(treeFixture.nativeElement);
    const nav = container.getByRole('navigation', { name: 'Ancestors of visible items' });
    const zoneC = container.getByRole('treeitem', { name: 'Zone C' });

    await scrollToRow(treeFixture, 'Sensor 3');
    tree.scrollItemIntoView(tree.items()[0].children![0].children![0].children![0]);

    await expect
      .poll(
        () =>
          zoneC.element().getBoundingClientRect().top - nav.element().getBoundingClientRect().bottom
      )
      .toBe(0);
  });

  it('should work without virtualization and selection and update when collapsing a pinned ancestor', async () => {
    const clicked: TreeItem[] = [];
    const treeFixture = await createTree({
      stickyAncestors: true,
      isVirtualized: false,
      enableSelection: false,
      onClicked: item => clicked.push(item)
    });
    const container = page.elementLocator(treeFixture.nativeElement);
    const nav = container.getByRole('navigation', { name: 'Ancestors of visible items' });

    await scrollToRow(treeFixture, 'Sensor 3');
    await expect.element(nav).toBeVisible();
    await expect.element(nav.getByRole('button', { name: 'Campus North' })).toBeVisible();

    treeFixture.componentInstance.collapseTreeItem(treeFixture.componentInstance.items()[0]);
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    await treeFixture.whenStable();

    await expect.element(nav.getByRole('button', { name: 'Campus North' })).not.toBeInTheDocument();
    const southButton = nav.getByRole('button', { name: 'Campus South' });
    await expect.element(southButton).toBeVisible();

    // Navigating by keyboard focuses the row without selecting it.
    southButton.element().focus();
    await userEvent.keyboard('{Enter}');
    await expect.element(container.getByRole('treeitem', { name: 'Campus South' })).toHaveFocus();
    expect(clicked).toEqual([]);
  });
});
