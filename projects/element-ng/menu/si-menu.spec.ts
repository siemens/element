/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { CdkMenuTrigger } from '@angular/cdk/menu';
import { ComponentHarness, HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MenuItem as MenuItemLegacy } from '@siemens/element-ng/common';
import { SiLinkActionService } from '@siemens/element-ng/link';
import {
  provideMockTranslateServiceBuilder,
  SiTranslateService
} from '@siemens/element-translate-ng/translate';
import { of } from 'rxjs';
import { page } from 'vitest/browser';

import { MenuItem } from './si-menu-model';
import { SiMenuModule } from './si-menu.module';
import { SiMenuItemHarness } from './testing/si-menu.harness';

class ButtonHarness extends ComponentHarness {
  static hostSelector = 'button';
  async click(): Promise<void> {
    return (await this.host()).click();
  }
}

@Component({
  imports: [SiMenuModule, CdkMenuTrigger],
  template: `
    <button class="btn" type="button" [cdkMenuTriggerFor]="menu">Toggle Menu</button>
    <ng-template #menu>
      <si-menu-factory actionParam="action!" [items]="items" />
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.Eager
})
class TestLegacyObjectComponent {
  items: MenuItemLegacy[] = [
    { title: 'header', isHeading: true },
    { title: 'first item', disabled: true },
    {
      type: 'check',
      title: 'check',
      selectionState: 'check',
      action: () =>
        (this.items[2].selectionState = this.items[2].selectionState === 'check' ? '' : 'check')
    },
    {
      type: 'radio',
      icon: 'element-test-icon',
      selectionState: '',
      title: 'radio1',
      action: () => {
        this.items[3].selectionState = 'radio';
        this.items[4].selectionState = '';
      }
    },
    {
      type: 'radio',
      title: 'radio2',
      selectionState: 'radio',
      action: () => {
        this.items[3].selectionState = '';
        this.items[4].selectionState = 'radio';
      }
    },
    {
      title: 'children',
      badge: 'badged',
      items: [{ title: 'child1' }, { title: 'child2' }]
    },
    { title: 'action', action: () => {} },
    { title: 'actionService', type: 'check', action: 'action' }
  ];
}

// preparing for <si-context-menu-object> with new item type, which should have the same test scenario
const withObjectType = <
  ItemType extends MenuItemLegacy,
  ComponentType extends { items: ItemType[] }
>(
  siContextMenuType: 'legacy-object',
  componentType: new (...args: any) => ComponentType
): void => {
  describe(`with ${siContextMenuType}`, () => {
    let fixture: ComponentFixture<ComponentType>;
    let loader: HarnessLoader;
    let rootLoader: HarnessLoader;

    const toggle = async (): Promise<void> => {
      await (await loader.getHarness(ButtonHarness)).click();
    };

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [{ provide: SiLinkActionService, useValue: { emit: vi.fn() } }]
      });
      fixture = TestBed.createComponent(componentType);
      loader = TestbedHarnessEnvironment.loader(fixture);
      rootLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
    });

    it('should toggle checkbox', async () => {
      const checkboxIndex = 2;
      const spy = vi.spyOn(
        fixture.componentInstance.items[checkboxIndex] as { action: (action?: any) => void },
        'action'
      );

      await toggle();
      const checkMenuItem = await rootLoader.getHarness(SiMenuItemHarness.with({ text: 'check' }));
      expect(await checkMenuItem.isChecked()).toBe(true);
      await checkMenuItem.click();
      await toggle();
      expect(
        await (await rootLoader.getHarness(SiMenuItemHarness.with({ text: 'check' }))).isChecked()
      ).toBe(false);
      expect(spy).toHaveBeenCalledWith('action!');
    });

    it('should toggle radio', async () => {
      await toggle();
      let radioItems = await rootLoader.getAllHarnesses(
        SiMenuItemHarness.with({ text: /radio\d+/ })
      );
      expect(await radioItems[0].isChecked()).toBe(false);
      expect(await radioItems[1].isChecked()).toBe(true);

      await radioItems[0].click();
      await toggle();
      radioItems = await rootLoader.getAllHarnesses(SiMenuItemHarness.with({ text: /radio\d+/ }));
      expect(await radioItems[0].isChecked()).toBe(true);
      expect(await radioItems[1].isChecked()).toBe(false);
    });

    it('should have submenu', async () => {
      await toggle();
      const menuItem = await rootLoader.getHarness(SiMenuItemHarness.with({ text: 'children' }));
      expect(await menuItem.hasSubmenu()).toBe(true);
      await menuItem.hover();

      const menu = await menuItem.getSubmenu();
      expect(await menu?.getItemTexts()).toEqual(['child1', 'child2']);
      expect(await menuItem.isActive()).toBe(true);
    });

    it('should have icon', async () => {
      await toggle();
      const menuItem = await rootLoader.getHarness(SiMenuItemHarness.with({ text: 'radio1' }));
      expect(await menuItem.hasIcon('element-test-icon')).toBe(true);
    });

    it('should have badge', async () => {
      await toggle();
      const menuItem = await rootLoader.getHarness(SiMenuItemHarness.with({ text: 'children' }));
      expect(await menuItem.getBadgeText()).toBe('badged');
    });

    it('should be disabled', async () => {
      await toggle();
      const menuItem = await rootLoader.getHarness(SiMenuItemHarness.with({ text: 'first item' }));
      expect(await menuItem.isDisabled()).toBe(true);
    });

    it('should update on object mutation', async () => {
      const disabledIndex = 1;
      await toggle();
      const menuItem = await rootLoader.getHarness(SiMenuItemHarness.with({ text: 'first item' }));
      expect(await menuItem.isDisabled()).toBe(true);
      if (!fixture.componentInstance.items[disabledIndex].type) {
        fixture.componentInstance.items[disabledIndex].disabled = false;
        fixture.changeDetectorRef.markForCheck();
      }
      expect(await menuItem.isDisabled()).toBe(false);
    });

    it('should trigger an action', async () => {
      const actionIndex = 6;
      const spy = vi.spyOn(
        fixture.componentInstance.items[actionIndex] as { action: (action?: any) => void },
        'action'
      );
      await toggle();
      const menuItem = await rootLoader.getHarness(SiMenuItemHarness.with({ text: 'action' }));
      await menuItem.click();
      expect(spy).toHaveBeenCalledWith('action!');
    });

    it('should trigger action service', async () => {
      const actionIndex = 7;
      const actionService = TestBed.inject(SiLinkActionService);

      await toggle();
      const menuItem = await rootLoader.getHarness(
        SiMenuItemHarness.with({ text: 'actionService' })
      );
      await menuItem.click();
      expect(actionService.emit).toHaveBeenCalledWith(
        fixture.componentInstance.items[actionIndex],
        'action!'
      );
    });
  });
};

describe('SiContextMenu', () => {
  withObjectType('legacy-object', TestLegacyObjectComponent);
});

@Component({
  imports: [SiMenuModule],
  template: `
    <si-menu>
      <si-menu-item icon="element-export">
        Export
        @if (showDescription()) {
          <span siMenuItemDescription>Download as CSV or PDF</span>
        }
      </si-menu-item>
      <si-menu-item> Plain item </si-menu-item>
      <si-menu-item>
        Empty description
        <span siMenuItemDescription></span>
      </si-menu-item>
      <si-menu-item badge="3">
        Comments
        <span siMenuItemDescription>Unread team discussions</span>
      </si-menu-item>
      <si-menu-item-checkbox [checked]="true">
        Show archived
        <span siMenuItemDescription>Include archived entries</span>
      </si-menu-item-checkbox>
      <si-menu-item-radio [checked]="true">
        Compact
        <span siMenuItemDescription>Higher information density</span>
      </si-menu-item-radio>
    </si-menu>
  `
})
class DeclarativeDescriptionHostComponent {
  readonly showDescription = signal(true);
}

@Component({
  imports: [SiMenuModule],
  template: `
    <si-menu-bar>
      <si-menu-item icon="element-export">
        Export
        <span siMenuItemDescription>Should not appear in bar</span>
      </si-menu-item>
      <si-menu-item icon="element-cancel" aria-label="Cancel" />
    </si-menu-bar>
  `
})
class MenuBarDescriptionHostComponent {}

@Component({
  imports: [SiMenuModule],
  template: `<si-menu-factory [items]="items()" />`
})
class FactoryDescriptionHostComponent {
  readonly items = signal<MenuItem[]>([
    {
      type: 'action',
      label: 'ACTION.LABEL',
      description: 'ACTION.DESC',
      icon: 'element-export',
      action: () => {}
    },
    {
      type: 'action',
      label: 'PLAIN.LABEL',
      action: () => {}
    },
    {
      type: 'group',
      label: 'GROUP.LABEL',
      description: 'GROUP.DESC',
      children: [{ type: 'action', label: 'CHILD.LABEL', action: () => {} }]
    },
    {
      type: 'router-link',
      label: 'ROUTER.LABEL',
      description: 'ROUTER.DESC',
      routerLink: ['/details']
    },
    {
      type: 'link',
      label: 'LINK.LABEL',
      description: 'LINK.DESC',
      href: 'https://example.com'
    },
    {
      type: 'checkbox',
      label: 'CHECK.LABEL',
      description: 'CHECK.DESC',
      checked: true,
      action: () => {}
    },
    {
      type: 'radio',
      label: 'RADIO.LABEL',
      description: 'RADIO.DESC',
      checked: false,
      action: () => {}
    }
  ]);
}

describe('SiMenuItem description', () => {
  describe('declarative API', () => {
    let fixture: ComponentFixture<DeclarativeDescriptionHostComponent>;
    let loader: HarnessLoader;

    beforeEach(async () => {
      fixture = TestBed.createComponent(DeclarativeDescriptionHostComponent);
      loader = TestbedHarnessEnvironment.loader(fixture);
      await fixture.whenStable();
    });

    it('should render projected descriptions on all menu item types', async () => {
      const exportItem = await loader.getHarness(SiMenuItemHarness.with({ text: 'Export' }));
      expect(await exportItem.getDescription()).toBe('Download as CSV or PDF');

      const commentsItem = await loader.getHarness(SiMenuItemHarness.with({ text: 'Comments' }));
      expect(await commentsItem.getDescription()).toBe('Unread team discussions');

      const checkboxItem = await loader.getHarness(
        SiMenuItemHarness.with({ text: 'Show archived' })
      );
      expect(await checkboxItem.getDescription()).toBe('Include archived entries');

      const radioItem = await loader.getHarness(SiMenuItemHarness.with({ text: 'Compact' }));
      expect(await radioItem.getDescription()).toBe('Higher information density');

      const plainItem = await loader.getHarness(SiMenuItemHarness.with({ text: 'Plain item' }));
      expect(await plainItem.getDescription()).toBeNull();
    });

    it('should hide empty projected description elements', async () => {
      const emptyItem = await loader.getHarness(
        SiMenuItemHarness.with({ text: 'Empty description' })
      );
      expect(await emptyItem.getDescription()).toBeNull();

      const root = page.elementLocator(fixture.nativeElement);
      const emptyItemEl = root
        .getByRole('menuitem', { name: 'Empty description', exact: true })
        .element();
      await expect
        .element(page.elementLocator(emptyItemEl.querySelector('.item-description')!))
        .not.toBeVisible();
    });

    it('should update description when toggled dynamically', async () => {
      const exportHarness = await loader.getHarness(SiMenuItemHarness.with({ text: 'Export' }));
      const root = page.elementLocator(fixture.nativeElement);
      const descriptionEl = root.getByText('Download as CSV or PDF');
      await expect.element(descriptionEl).toBeVisible();
      expect(await exportHarness.getDescription()).toBe('Download as CSV or PDF');

      fixture.componentInstance.showDescription.set(false);
      await fixture.whenStable();

      await expect.element(descriptionEl).not.toBeInTheDocument();
      expect(await exportHarness.getDescription()).toBeNull();
    });
  });

  describe('horizontal menu bar', () => {
    it('should not render descriptions inside si-menu-bar and keep icon-only items intact', async () => {
      const fixture = TestBed.createComponent(MenuBarDescriptionHostComponent);
      const loader = TestbedHarnessEnvironment.loader(fixture);
      await fixture.whenStable();

      const exportItem = await loader.getHarness(SiMenuItemHarness.with({ text: 'Export' }));
      expect(await exportItem.getDescription()).toBeNull();

      const root = page.elementLocator(fixture.nativeElement);
      await expect.element(root.getByText('Should not appear in bar')).not.toBeInTheDocument();
      await expect
        .element(root.getByRole('menuitem', { name: 'Cancel', exact: true }))
        .toBeVisible();
    });
  });

  describe('factory API', () => {
    it('should render and translate descriptions for all MenuItemBase types', async () => {
      TestBed.configureTestingModule({
        providers: [
          provideRouter([]),
          provideMockTranslateServiceBuilder(
            () =>
              ({
                translate: (key: string) => `t:${key}`,
                translateAsync: (key: string) => of(`t:${key}`)
              }) as SiTranslateService
          )
        ]
      });

      const fixture = TestBed.createComponent(FactoryDescriptionHostComponent);
      const loader = TestbedHarnessEnvironment.loader(fixture);
      await fixture.whenStable();

      const expected: [string, string | null][] = [
        ['t:ACTION.LABEL', 't:ACTION.DESC'],
        ['t:PLAIN.LABEL', null],
        ['t:GROUP.LABEL', 't:GROUP.DESC'],
        ['t:ROUTER.LABEL', 't:ROUTER.DESC'],
        ['t:LINK.LABEL', 't:LINK.DESC'],
        ['t:CHECK.LABEL', 't:CHECK.DESC'],
        ['t:RADIO.LABEL', 't:RADIO.DESC']
      ];

      for (const [label, description] of expected) {
        const harness = await loader.getHarness(SiMenuItemHarness.with({ text: label }));
        expect(await harness.getDescription()).toBe(description);
      }
    });
  });
});
