/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { expect, test } from '../../support/test-helpers';

test.describe('navbar launchpad', () => {
  const example = 'si-navbar/si-navbar-primary';
  const exampleEnd = 'si-navbar/si-navbar-primary-end';
  // Temporary suppression tracked in #3014.
  const labelContentNameMismatchRule = {
    id: 'label-content-name-mismatch',
    enabled: false
  };

  test(example + ' on a normal screen', async ({ page, si }) => {
    await si.visitExample(example);

    await page.getByText('item 2', { exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'item 2' })).toBeVisible();
    await si.runVisualAndA11yTests('normal-expanded');
  });

  test(example + ' on a small screen', async ({ page, si }) => {
    await page.setViewportSize({ width: 500, height: 660 });
    await si.visitExample(example, false);

    await page.getByLabel('Show navigation').click();
    await page.getByText('item 2', { exact: true }).click();
    await si.runVisualAndA11yTests('small-expanded');
  });

  test(exampleEnd + ' with account on a normal screen', async ({ page, si }) => {
    await si.visitExample(exampleEnd);

    await page.getByRole('button', { name: 'Jane Smith' }).click();
    await page.getByText('Company').click();
    await expect(page.getByRole('dialog', { name: 'Company' })).toBeVisible();
    await si.runVisualAndA11yTests('normal-expanded', {
      axeRulesSet: [labelContentNameMismatchRule]
    });
  });

  test(exampleEnd + ' on a small screen', async ({ page, si }) => {
    await page.setViewportSize({ width: 500, height: 660 });
    await si.visitExample(exampleEnd, false);

    await page.getByLabel('Show actions').click();
    await page.getByRole('button', { name: 'Help' }).click();
    await expect(page.getByRole('group', { name: 'Help' })).toBeVisible();
    await si.runVisualAndA11yTests('small-expanded', {
      axeRulesSet: [labelContentNameMismatchRule]
    });
  });
});
