/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { test } from '../../support/test-helpers';

const dateLabel = (date: Date): string =>
  new Intl.DateTimeFormat('en', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    calendar: 'gregory'
  }).format(date);

test.describe('si-datepicker', () => {
  test.beforeEach(async ({ page }) => {
    // Ensure the current date and time for running the tests is always the same
    await page.clock.setFixedTime(Date.UTC(2022, 1, 28, 10, 34, 24, 345));
  });

  const example = 'si-datepicker/si-date-range';

  test(example + ' default', async ({ page, si }) => {
    await si.visitExample(example);
    await si.runVisualAndA11yTests(undefined);
  });

  test(example + ' selection', async ({ page, si }) => {
    await si.visitExample(example);
    await page.getByLabel('Open calendar').first().click();
    await page.locator('tbody > tr .si-h4').first().click();
    await page.locator('tbody > tr .si-h4').nth(5).click();
    await si.runVisualAndA11yTests('selection');
  });

  test(example + ' input focus shows focus ring', async ({ page, si }) => {
    await si.visitExample(example);
    await page.locator('si-date-range input').first().focus();
    await si.runVisualAndA11yTests('input-focus', { skipAriaSnapshot: true });
  });

  test(example + ' calendar button focus hides focus ring', async ({ page, si }) => {
    await si.visitExample(example);
    await page.getByLabel('Open calendar').first().focus();
    await si.runVisualAndA11yTests('button-focus', { skipAriaSnapshot: true });
  });
});

test.describe('si-datepicker', () => {
  test.beforeEach(async ({ page }) => {
    // Ensure the current date and time for running the tests is always the same
    await page.clock.setFixedTime(Date.UTC(2022, 1, 28, 10, 34, 24, 345));
  });

  const example = 'si-datepicker/si-date-range-playground';

  test(example + ' selection', async ({ page, si }) => {
    await si.visitExample(example);
    await page.getByLabel('Open calendar').first().click();
    await page.locator('tbody > tr .si-h4').first().click();
    await page.locator('tbody > tr .si-h4').nth(5).click();
    await si.runVisualAndA11yTests('selection');
  });

  test(example + ' ignore-time', async ({ page, si }) => {
    await si.visitExample(example);
    await page.getByLabel('Open calendar').first().click();
    await si.runVisualAndA11yTests('ignore-time-1');
    await page.getByText('Include time').first().click();
    await si.runVisualAndA11yTests('ignore-time-2');
  });

  test(example + ' click-through-months', async ({ page, si }) => {
    await si.visitExample(example);
    await page.getByLabel('Open calendar').first().click();

    const button = await page
      .locator('.first-datepicker')
      .first()
      .getByLabel('Next')
      .elementHandle();

    for (let index = 0; index < 10; index++) {
      await button!.click();
    }
    await si.runVisualAndA11yTests('click-through-months-1');
    await page.locator('.second-datepicker').first().getByLabel('Back').click();
    await si.runVisualAndA11yTests('click-through-months-2');
  });

  test(example + ' preview-range', async ({ page, si }) => {
    await si.visitExample(example);
    await page.getByLabel('Open calendar').first().click();
    const startDateLabel = dateLabel(new Date(2023, 2, 26));
    const endDateLabel = dateLabel(new Date(2023, 3, 8));
    await page.getByLabel(startDateLabel).click();
    await page.getByLabel(endDateLabel).hover();
    await si.runVisualAndA11yTests('preview-range-hover');
    await page.getByLabel(endDateLabel).click();
  });
});
