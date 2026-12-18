/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */

import { expect, test } from '../../support/test-helpers';

test.describe('ag-grid-infinite', () => {
  const example = 'ag-grid/ag-grid-infinite';

  test(example, async ({ page, si }) => {
    await page.clock.install();
    await si.visitExample(example);

    // Wait for ag-grid to be fully rendered
    await expect(page.locator('.ag-root-wrapper')).toBeVisible();
    await expect(page.locator('.ag-row').first()).toBeVisible();

    // Verify columns are present
    await expect(page.locator('.ag-header-cell-text').filter({ hasText: 'name' })).toBeVisible();
    await expect(page.locator('.ag-header-cell-text').filter({ hasText: 'role' })).toBeVisible();

    await si.runVisualAndA11yTests('ag-grid-infinite', {
      axeRulesSet: [{ id: 'empty-table-header', enabled: false }]
    });

    const waitForRowsLoaded = async (): Promise<void> => {
      await expect
        .poll(async () => {
          if ((await page.locator('.ag-skeleton-effect').count()) > 0) {
            await si.fastForward(5000);
          }
          return page.locator('.ag-skeleton-effect').count();
        })
        .toBe(0);
    };

    // Advance past the 5000ms simulated server delays until all visible/buffered blocks load
    await waitForRowsLoaded();

    // Scroll to the bottom to trigger infinite loading
    const gridBody = page.locator('.ag-grid-viewport');
    const initialRowCount = await page.locator('.ag-row').count();

    await gridBody.evaluate(el => {
      el.scrollTop = el.scrollHeight;
    });

    // Wait for ag-grid to request the next block, then advance past the 5000ms simulated delay
    await expect(page.locator('.ag-skeleton-effect')).not.toHaveCount(0);
    await waitForRowsLoaded();

    // Wait for new rows to load
    await expect(page.locator('.ag-row')).not.toHaveCount(initialRowCount);

    await si.runVisualAndA11yTests('ag-grid-infinite-after-scroll', {
      axeRulesSet: [{ id: 'empty-table-header', enabled: false }]
    });
  });
});
