/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { expect, test } from '../../support/test-helpers';

test.describe('si-menu', () => {
  const examples = ['si-menu/si-menu', 'si-menu/si-menu-factory-legacy', 'si-menu/si-menu-factory'];
  examples.forEach(example => {
    test(example, async ({ page, si }) => {
      await page.setViewportSize({ width: 760, height: 600 });
      await si.visitExample(example, false);
      await page.getByRole('button', { name: 'Menu' }).click();
      await page.getByRole('menuitem', { name: 'Paste as', exact: true }).focus();
      await page.getByRole('menuitem', { name: 'Paste as', exact: true }).press('ArrowRight');
      await si.runVisualAndA11yTests('dropdown');
    });
  });

  test('si-menu/si-menu-descriptions', async ({ page, si }) => {
    await page.setViewportSize({ width: 920, height: 620 });
    await si.visitExample('si-menu/si-menu-descriptions', false);
    const factoryExport = page.getByRole('menuitem', { name: /Export as/ }).last();
    await factoryExport.focus();
    await factoryExport.press('ArrowRight');
    await expect(page.getByRole('menuitem', { name: /CSV/ })).toBeVisible();
    await si.runVisualAndA11yTests('submenu');
  });

  const example = 'si-menu/si-menu-bar';
  test(example, async ({ page, si }) => {
    await si.visitExample(example);
    await page.getByText('Item 1').click();
    await si.runVisualAndA11yTests();
  });
});
