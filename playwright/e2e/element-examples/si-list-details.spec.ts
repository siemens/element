/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { expect, test } from '../../support/test-helpers';

test.describe('si-list-details', () => {
  const example = 'si-list-details/si-list-details';

  test(example, async ({ page, si }) => {
    await si.visitExample(example);
    await expect(page.locator('ngx-datatable')).toBeInViewport({ ratio: 0.05 });
    await expect(page.getByText('No entity selected.')).toBeInViewport({ ratio: 0.05 });
    await si.runVisualAndA11yTests(undefined, {
      axeRulesSet: [{ id: 'scrollable-region-focusable', enabled: false }]
    });

    // Select first row
    await page.locator('ngx-datatable .datatable-body-row').first().click();
    await expect(page.getByText('{ "id": ')).toBeInViewport({ ratio: 0.05 });
    await si.runVisualAndA11yTests('first-details', {
      axeRulesSet: [{ id: 'scrollable-region-focusable', enabled: false }]
    });

    // Select second row
    await page.locator('ngx-datatable .datatable-body-row').nth(1).click();
    await expect(page.getByText('{ "id": ')).toBeInViewport({ ratio: 0.05 });
    await si.runVisualAndA11yTests('second-details', {
      axeRulesSet: [{ id: 'scrollable-region-focusable', enabled: false }]
    });
  });

  test(`${example} – small viewport`, async ({ page, si }) => {
    await si.visitExample(example);
    await page.setViewportSize({ width: 600, height: 800 }); // mdMinimum is 768px
    await expect(page.locator('si-split')).toHaveCount(0);
    await expect(page.locator('ngx-datatable')).toBeInViewport({ ratio: 0.05 });
    await expect(
      page.getByText('No entity selected.').or(page.getByText('{ "id": '))
    ).not.toBeInViewport({ ratio: 0.05 });
    await si.runVisualAndA11yTests('small-viewport', {
      axeRulesSet: [
        { id: 'scrollable-region-focusable', enabled: false },
        { id: 'role-img-alt', enabled: false } // Image has labelledby, but no alt text
      ]
    });

    // Select first row
    await page.locator('ngx-datatable datatable-body-cell').first().click();
    await expect(page.locator('ngx-datatable')).not.toBeInViewport({ ratio: 0.05 });
    await expect(page.getByText('{ "id": ')).toBeInViewport({ ratio: 0.05 });
    await si.runVisualAndA11yTests('small-viewport-first-details', {
      axeRulesSet: [
        { id: 'scrollable-region-focusable', enabled: false },
        { id: 'role-img-alt', enabled: false } // Image has labelledby, but no alt text
      ]
    });

    // Click back button
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(page.locator('ngx-datatable')).toBeInViewport({ ratio: 0.05 });
    await si.runVisualAndA11yTests('small-viewport-back-list', {
      skipAriaSnapshot: true,
      axeRulesSet: [
        { id: 'scrollable-region-focusable', enabled: false },
        { id: 'role-img-alt', enabled: false } // Image has labelledby, but no alt text
      ]
    });

    // Select second row
    await page.locator('ngx-datatable .datatable-body-row').nth(1).click();
    await expect(page.locator('ngx-datatable')).not.toBeInViewport({ ratio: 0.05 });
    await expect(page.getByText('{ "id": ')).toBeInViewport({ ratio: 0.05 });
    await si.runVisualAndA11yTests('small-viewport-second-details', {
      axeRulesSet: [
        { id: 'scrollable-region-focusable', enabled: false },
        { id: 'role-img-alt', enabled: false } // Image has labelledby, but no alt text
      ]
    });
  });

  test(`${example} – resized`, async ({ page, si }) => {
    await si.visitExample(example);
    await expect(page.locator('si-split')).toHaveCount(1);
    await expect(page.locator('ngx-datatable')).toBeInViewport({ ratio: 0.05 });
    await expect(page.getByText('No entity selected.')).toBeInViewport({ ratio: 0.05 });
    // Resize the split
    const split = page.locator('si-split');
    const splitHandle = split.locator('.si-split-gutter');
    const splitHandleBox = (await splitHandle.boundingBox())!;
    const x = splitHandleBox.x + splitHandleBox.width / 2;
    const y = splitHandleBox.y + splitHandleBox.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 100, y);
    await page.mouse.up();
    await expect(page.locator('ngx-datatable')).toBeInViewport({ ratio: 0.05 });
    await expect(page.getByText('No entity selected.')).toBeInViewport({ ratio: 0.05 });
    // Click one of the items in the table
    await page.locator('ngx-datatable .datatable-body-row').first().click();
    await expect(page.locator('ngx-datatable')).toBeInViewport({ ratio: 0.05 });
    await expect(page.getByText('{ "id": ')).toBeInViewport({ ratio: 0.05 });
    await si.runVisualAndA11yTests('resized', {
      axeRulesSet: [{ id: 'scrollable-region-focusable', enabled: false }]
    });
  });

  test(`${example} – restore split state after resize`, async ({ page, si }) => {
    await si.visitExample(example);
    const split = page.locator('si-split');
    await expect(split).toHaveCount(1);

    const listPart = page.locator('si-split > si-split-part').first();
    const initialWidth = (await listPart.boundingBox())!.width;

    // Resize the split by dragging gutter
    const splitHandle = split.locator('.si-split-gutter');
    const splitHandleBox = (await splitHandle.boundingBox())!;
    const x = splitHandleBox.x + splitHandleBox.width / 2;
    const y = splitHandleBox.y + splitHandleBox.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 100, y);
    await page.mouse.up();

    const resizedWidth = (await listPart.boundingBox())!.width;
    expect(resizedWidth).toBeGreaterThan(initialWidth + 50);

    // Reload the example to verify state restoration
    await page.reload();
    await si.visitExample(example);
    await expect(listPart).toBeVisible();

    // Verify split state (width) is restored
    await expect
      .poll(async () => Math.abs((await listPart.boundingBox())!.width - resizedWidth))
      .toBeLessThan(15);
  });

  test('with router in mobile mode', async ({ page, si }) => {
    await page.setViewportSize({ width: 600, height: 800 }); // mdMinimum is 768px
    await si.visitExample('si-list-details/si-list-details-router');
    await page.getByRole('cell', { name: 'Max Meier 2', exact: true }).click();
    await expect(page.getByText(`"name": "Max Meier 2"`)).toBeInViewport();
    await page.goBack();
    await expect(page.getByRole('cell', { name: 'Max Meier 2', exact: true })).toBeInViewport();
  });

  test('with custom details header', async ({ page, si }, testInfo) => {
    const customHeaderExample = 'si-list-details/si-list-details-custom-header';
    // Temporary suppression tracked in #3014.
    const labelContentNameMismatchRule = {
      id: 'label-content-name-mismatch',
      enabled: false
    };

    await si.visitExample(customHeaderExample);
    await si.runVisualAndA11yTests(undefined, {
      axeRulesSet: [labelContentNameMismatchRule]
    });

    await page.getByRole('tab', { name: 'Address' }).click();
    await expect(page.getByRole('tabpanel')).toContainText('Industriestrasse 10');

    await page.setViewportSize({ width: 600, height: 800 });
    await si.visitExample(customHeaderExample);

    const firstUser = page.getByRole('button', { name: 'Select Jane Smith' });
    const backButton = page.getByRole('button', { name: 'Back to users' });
    await expect(firstUser).toBeInViewport();
    await firstUser.click();
    await expect(backButton).toBeFocused();
    await expect(page.getByRole('heading', { name: 'Jane Smith', level: 2 })).toBeInViewport();
    await si.runVisualAndA11yTests('mobile-details', {
      axeRulesSet: [labelContentNameMismatchRule]
    });

    await backButton.click();
    await expect(firstUser).toBeFocused();
  });
});
