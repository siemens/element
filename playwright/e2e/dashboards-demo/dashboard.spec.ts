/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import type { Locator, Page } from '@playwright/test';

import { expect, test } from '../../support/test-helpers';

const waitForStableGridItemHeight = async (
  gridItem: Locator,
  expectedHeight: number
): Promise<void> => {
  await expect(gridItem).toHaveCSS('height', `${expectedHeight}px`);
  await expect
    .poll(async () =>
      gridItem.evaluate(async element => {
        const heights: number[] = [];
        for (let frame = 0; frame < 3; frame++) {
          await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
          heights.push(element.getBoundingClientRect().height);
        }
        return heights;
      })
    )
    .toEqual([expectedHeight, expectedHeight, expectedHeight]);
};

const waitForStableBoundingBox = async (locator: Locator): Promise<void> => {
  await expect
    .poll(async () =>
      locator.evaluate(async element => {
        const boxes = new Set<string>();
        for (let frame = 0; frame < 3; frame++) {
          await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
          const { x, y, width, height } = element.getBoundingClientRect();
          boxes.add(`${x},${y},${width},${height}`);
        }
        return boxes.size;
      })
    )
    .toBe(1);
};

test.describe('dashboard', () => {
  const example = 'dashboard';
  const customCatalog = 'custom-catalog';
  const fixedWidgets = 'fixed-widgets';

  test(example, async ({ page, si }) => {
    await si.visitExample(example, undefined);
    await expect(page.getByRole('heading', { name: 'Sample Dashboard' })).toBeVisible();
    await si.runVisualAndA11yTests('normal');
  });

  test(example + ' tablet', async ({ page, si }) => {
    await page.setViewportSize({ width: 768, height: 1500 });
    await si.visitExample(example, false);
    await expect(page.getByRole('heading', { name: 'Sample Dashboard' })).toBeVisible();
    await si.runVisualAndA11yTests('tablet');
  });

  test(example + ' mobile', async ({ page, si }) => {
    await page.setViewportSize({ width: 375, height: 1500 });
    await si.visitExample(example, false);
    await expect(page.getByRole('heading', { name: 'Sample Dashboard' })).toBeVisible();
    await si.runVisualAndA11yTests('mobile');
  });

  test(fixedWidgets, async ({ page, si }) => {
    await si.visitExample(fixedWidgets, undefined);
    await expect(
      page.getByRole('heading', { name: 'Fixed number of widgets (no adding, no removing)' })
    ).toBeVisible();
    await expect(page.getByText('Some data is outdated')).toBeVisible();
    await si.runVisualAndA11yTests('normal');
  });

  test(example + 'edit', async ({ page, si }) => {
    await si.visitExample(example, undefined);
    await openWidgetCatalog(page);
    await expect(page.getByText('Hello World')).toBeVisible();
    const stepName = test.info().project.metadata.isESM ? 'esm-edit' : 'edit';
    await si.runVisualAndA11yTests(stepName);
  });

  test(example + 'empty', async ({ page, si }) => {
    await si.visitExample(example, undefined);
    const catalog = await openWidgetCatalog(page);
    await expect(catalog.getByRole('option', { name: /Hello World/ })).toBeVisible();
    const search = catalog.getByRole('textbox', { name: 'Search…' });
    await expect(search).toBeVisible();
    await search.fill('empty');
    await expect(catalog.getByText('No widgets found')).toBeVisible();
    await expect(catalog.getByText('Refine search')).toBeVisible();
    await si.runVisualAndA11yTests('empty');
  });

  test(example + ' catalog instance limits', async ({ page, si }) => {
    await si.visitExample(example, undefined);
    const catalog = await openWidgetCatalog(page);
    await catalog.getByRole('textbox', { name: 'Search…' }).fill('Chart');
    await expect(catalog.getByRole('option')).toHaveCount(5);

    const lineChart = catalog.getByRole('option', { name: /^Line Chart/ });
    const barChart = catalog.getByRole('option', { name: /^Bar Chart/ });
    const licensedChart = catalog.getByRole('option', { name: /^Circle Chart/ });
    const addedChart = catalog.getByRole('option', { name: /^Gauge Chart/ });
    const webComponentChart = catalog.getByRole('option', {
      name: 'Chart (web-component)',
      exact: true
    });
    const addButton = catalog.getByRole('button', { name: 'Add', exact: true });

    await expect(lineChart).toBeEnabled();
    await expect(licensedChart).toBeDisabled();
    await expect(licensedChart.locator('si-badge')).toHaveText('Requires license');
    await expect(licensedChart.locator('si-badge')).toHaveClass(/bg-info/);
    await expect(licensedChart.locator('input')).toBeDisabled();
    await expect(licensedChart.locator('input')).not.toBeChecked();
    await expect(addedChart).toBeDisabled();
    await expect(addedChart.locator('si-badge')).toHaveText('Added');
    await expect(addedChart.locator('si-badge')).toHaveClass(/bg-default/);
    await expect(addedChart.locator('input')).toBeDisabled();
    await expect(addedChart.locator('input')).not.toBeChecked();
    await expect(addButton).toBeDisabled();

    for (const option of [licensedChart, addedChart]) {
      const disabledColor = await option
        .locator('.list-item-title')
        .evaluate(element => getComputedStyle(element).color);
      await expect(option.locator('.list-item-indicator')).toHaveCSS('color', disabledColor);
      const background = await option.evaluate(
        element => getComputedStyle(element).backgroundColor
      );
      await option.hover();
      await expect
        .poll(() => option.evaluate(element => getComputedStyle(element).backgroundColor))
        .toBe(background);
    }

    await licensedChart.click({ force: true });
    await addedChart.click({ force: true });
    await expect(licensedChart).toHaveAttribute('aria-selected', 'false');
    await expect(addedChart).toHaveAttribute('aria-selected', 'false');
    await expect(addButton).toBeDisabled();

    await lineChart.click();
    await expect(lineChart).toHaveAttribute('aria-selected', 'true');
    await expect(lineChart).toHaveClass(/active/);
    await expect(lineChart.locator('input')).toBeChecked();
    await expect(addButton).toBeEnabled();
    await lineChart.press('ArrowDown');
    await expect(barChart).toBeFocused();
    await barChart.press('ArrowDown');
    await expect(webComponentChart).toBeFocused();
    await webComponentChart.press('ArrowDown');
    await expect(lineChart).toBeFocused();
    await expect(licensedChart).not.toHaveClass(/active/);
    await expect(addedChart).not.toHaveClass(/active/);
    await si.runVisualAndA11yTests('catalog-instance-limits');
  });

  test(example + ' catalog limit after removing and adding a widget', async ({ page, si }) => {
    await si.visitExample(example, undefined);
    await page.getByLabel('Edit').click();
    await page
      .locator('si-dashboard-card')
      .filter({ hasText: 'Full Speed' })
      .getByLabel('Remove')
      .click();
    await page
      .locator('si-delete-confirmation-dialog')
      .getByRole('button', { name: 'Remove', exact: true })
      .click();
    await expect(page.getByText('Full Speed', { exact: true })).not.toBeVisible();

    const catalog = page.locator('si-widget-catalog');
    await page.getByRole('button', { name: 'Add widget', exact: true }).click();
    await expect(catalog).toBeVisible();
    await catalog.getByRole('textbox', { name: 'Search…' }).fill('Gauge Chart');
    await expect(catalog.getByRole('option')).toHaveCount(1);
    const gaugeChart = catalog.getByRole('option', { name: /^Gauge Chart/ });
    await expect(gaugeChart).toBeEnabled();
    await expect(gaugeChart.locator('si-badge')).toHaveCount(0);
    await gaugeChart.click();
    await expect(gaugeChart.locator('input')).toBeChecked();
    await catalog.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(catalog).not.toBeAttached();
    await expect(page.getByText('Reasons to remember the name', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Add widget', exact: true }).click();
    await expect(catalog).toBeVisible();
    await catalog.getByRole('textbox', { name: 'Search…' }).fill('Gauge Chart');
    await expect(catalog.getByRole('option')).toHaveCount(1);
    await expect(gaugeChart).toBeDisabled();
    await expect(gaugeChart.locator('si-badge')).toHaveText('Added');
    await expect(gaugeChart.locator('input')).not.toBeChecked();
    await expect(gaugeChart).toHaveAttribute('aria-selected', 'false');
    await expect(catalog.getByRole('button', { name: 'Add', exact: true })).toBeDisabled();
  });

  test(example + 'helloWorld', async ({ page, si }) => {
    await si.visitExample(example, undefined);
    await openWidgetCatalog(page);

    await page.getByRole('option', { name: 'Hello World' }).click();
    await page.getByText('Next', { exact: true }).click();

    // The editor is lazy loaded; its Title field signals it is ready.
    const title = page.getByRole('textbox', { name: 'Title' });
    const addBtn = page.getByText('Add', { exact: true });
    await expect(title).toBeVisible();
    await expect(addBtn).toBeEnabled();
    await title.fill('');
    await expect(addBtn).toBeDisabled();

    await title.fill('Dashboard World');
    await expect(addBtn).toBeEnabled();
    await si.runVisualAndA11yTests('hello-world-editor');
    await addBtn.click();

    // Wait for the lazy loaded widget content and for the grid layout to settle.
    const helloWorldHost = page.locator('si-widget-host', { hasText: 'Dashboard World' });
    await expect(helloWorldHost.getByRole('heading', { name: 'Hello Widgets!' })).toBeVisible();
    await waitForStableBoundingBox(helloWorldHost);
    await helloWorldHost.getByText('Dashboard World', { exact: true }).scrollIntoViewIfNeeded();

    await si.runVisualAndA11yTests('hello-world');
  });

  test(example + 'editor wizard', async ({ page, si }) => {
    await si.visitExample(example, undefined);
    await openWidgetCatalog(page);

    const contact = page.getByRole('option', {
      name: 'Add a contact card to your dashboard.'
    });

    await expect(contact).toBeVisible();
    await expect(contact).not.toHaveClass(/active/);

    await contact.click();
    await expect(contact).toHaveClass(/active/);

    // The catalog and the editor wizard share the same Next button.
    const next = page.getByText('Next', { exact: true });
    await next.click();

    // The editor is lazy loaded; its first field signals it is ready.
    const firstName = page.getByRole('textbox', { name: 'First Name' });
    const lastName = page.getByRole('textbox', { name: 'Last Name' });
    await expect(firstName).toBeVisible();
    await expect(next).toBeDisabled();
    await si.runVisualAndA11yTests('contact-editor-step-1');

    await firstName.fill('Lorem Ipsum');
    await lastName.fill('Dolor Sit');
    await lastName.press('Tab');
    await expect(next).toBeEnabled();
    await next.click();
    await expect(page.getByText('Company Information')).toBeVisible();

    const addBtn = page.getByText('Add', {
      exact: true
    });

    await expect(addBtn).toBeDisabled();

    await si.runVisualAndA11yTests('contact-editor-step-2');
    const jobTitle = page.getByRole('textbox', { name: 'Job title' });
    await jobTitle.fill('Software Engineer');

    await expect(addBtn).not.toBeDisabled();
    await addBtn.click();

    await page
      .locator('si-widget-host', {
        hasText: 'Lorem Ipsum Dolor Sit'
      })
      .scrollIntoViewIfNeeded();

    await si.runVisualAndA11yTests('contact-widget');
  });

  test(example + ' delete', async ({ page, si }) => {
    await si.visitExample(example, undefined);
    const gridItems = page.locator('.grid-stack-item');
    const projectIssues = page.locator('si-widget-host', { hasText: 'Project Issues!' });
    await expect(gridItems).toHaveCount(8);
    await expect(projectIssues).toHaveCount(1);
    await expect(projectIssues).toHaveAttribute('gs-h', '3');
    await waitForStableGridItemHeight(projectIssues, 300);

    await expect(page.getByLabel('Edit')).toBeVisible();
    const editBtn = page.getByLabel('Edit');
    await editBtn.click();
    const pieChart = page.locator('si-dashboard-card').filter({ hasText: 'Pie Chart' });
    await pieChart.getByLabel('Remove').click();
    await expect(page.locator('si-delete-confirmation-dialog')).toBeVisible();
    await si.waitForAllAnimationsToComplete();
    await si.runVisualAndA11yTests('delete-confirmation-dialog');

    const deleteBtn = page.locator('si-delete-confirmation-dialog').getByText('Remove', {
      exact: true
    });
    await deleteBtn.click();
    await expect(page.locator('.modal-backdrop')).not.toBeVisible();
    await expect(page.getByText('Pie Chart', { exact: true })).not.toBeVisible();
    await expect(gridItems).toHaveCount(7);

    await si.waitForAllAnimationsToComplete();
    await expect(projectIssues).toHaveAttribute('gs-h', '3');
    await waitForStableGridItemHeight(projectIssues, 300);
    await si.runVisualAndA11yTests('delete');
  });

  test(customCatalog, async ({ page, si }) => {
    await si.visitExample(customCatalog, undefined);
    await expect(page.getByText('Your own dashboard')).toBeVisible();
    await si.runVisualAndA11yTests('custom-catalog');
  });

  test(example + ' federated widgets', async ({ page, si }) => {
    await si.visitExample(example, undefined);

    // The widget names vary based on ESM mode
    const isESM = test.info().project.metadata.isESM;
    const downloadWidgetName = isESM
      ? 'Download (native-federation)'
      : 'Download (module-federation)';
    const uploadWidgetName = isESM
      ? 'Upload (module-federation on native-federation shell)'
      : 'Upload (module-federation)';

    // Add Download widget
    await openWidgetCatalog(page);
    const downloadWidget = page.getByRole('option', {
      name: downloadWidgetName
    });
    await expect(downloadWidget).toBeVisible();
    await downloadWidget.click();
    const addBtn = page.getByText('Add', { exact: true });
    await expect(addBtn).not.toBeDisabled();
    await addBtn.click();
    await expect(page.locator('si-widget-host', { hasText: 'Download' })).toBeVisible();

    await expect(page.getByText('Add widget')).toBeVisible();
    const addWidgetBtn = page.getByText('Add widget');
    await addWidgetBtn.click();

    // Add Upload widget
    const uploadWidget = page.getByRole('option', {
      name: uploadWidgetName
    });
    await expect(uploadWidget).toBeVisible();
    await uploadWidget.click();
    const addBtn2 = page.getByText('Add', { exact: true });
    await expect(addBtn2).not.toBeDisabled();
    await addBtn2.click();
    await expect(page.locator('si-widget-host', { hasText: 'Upload' })).toBeVisible();

    // Scroll to show both widgets
    const uploadWidgetHost = page.locator('si-widget-host', {
      hasText: 'Upload'
    });
    await uploadWidgetHost.scrollIntoViewIfNeeded();

    const stepName = isESM ? 'native-federation-widgets' : 'module-federation-widgets';
    await si.runVisualAndA11yTests(stepName);
  });

  test(example + ' cancel restores auto-positioned layout', async ({ page, si }) => {
    await si.visitExample(example, undefined);
    await expect(page.getByRole('heading', { name: 'Sample Dashboard' })).toBeVisible();

    // Record original bounding boxes of all widgets keyed by gs-id once layout has settled
    const widgets = page.locator('si-widget-host');
    await expect(widgets).toHaveCount(8);
    await si.waitForAllAnimationsToComplete();
    const count = await widgets.count();
    const originalBoxes: Record<string, { x: number; y: number }> = {};
    for (let i = 0; i < count; i++) {
      const widget = widgets.nth(i);
      await waitForStableBoundingBox(widget);
      const itemId = await widget.getAttribute('gs-id');
      expect(itemId).toBeTruthy();
      const box = await widget.boundingBox();
      expect(box).toBeTruthy();
      originalBoxes[itemId!] = { x: Math.round(box!.x), y: Math.round(box!.y) };
    }

    // Enter edit mode
    const editBtn = page.getByLabel('Edit');
    await editBtn.click();
    await expect(page.getByText('Cancel')).toBeVisible();

    // Resize the Pie Chart widget by dragging the bottom-right resize handle to the left
    const pieChart = page.locator('si-widget-host', { hasText: 'Pie Chart' });
    await pieChart.hover();
    const resizeHandle = pieChart.locator('.ui-resizable-se');
    const handleBox = await resizeHandle.boundingBox();
    expect(handleBox).toBeTruthy();
    const startX = handleBox!.x + handleBox!.width / 2;
    const startY = handleBox!.y + handleBox!.height / 2;
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX - 100, startY);
    await page.mouse.up();

    // Move the Full Speed widget towards Pie Chart by dragging its overlay to the left
    const fullSpeed = page.locator('si-widget-host', { hasText: 'Full Speed' });
    await fullSpeed.scrollIntoViewIfNeeded();
    const fullSpeedDraggable = fullSpeed.locator('.draggable-overlay');
    const dragBox = await fullSpeedDraggable.boundingBox();
    expect(dragBox).toBeTruthy();
    const dragStartX = dragBox!.x + dragBox!.width / 2;
    const dragStartY = dragBox!.y + dragBox!.height / 2;
    await page.mouse.move(dragStartX, dragStartY);
    await page.mouse.down();
    await page.mouse.move(dragStartX - 150, dragStartY, { steps: 10 });
    await page.mouse.up();

    // Cancel the edit
    await page.getByText('Cancel', { exact: true }).click();
    // count 1: the dashboard edit button is visible, all c-a-b edit buttons are hidden
    await expect(page.getByLabel('Edit')).toHaveCount(1);

    // Scroll the widgets container to top before verifying positions
    await page.locator('.si-dashboard-content').evaluate(el => el.scrollTo(0, 0));

    // Verify all widgets returned to their original positions
    for (const [itemId, expectedBox] of Object.entries(originalBoxes)) {
      await expect(page.locator(`si-widget-host[gs-id="${itemId}"]`)).toHaveBoundingBox(
        expectedBox
      );
    }
  });

  test(example + ' web-component note widget', async ({ page, si }) => {
    await si.visitExample(example, undefined);
    await openWidgetCatalog(page);

    const noteWidget = page.getByRole('option', {
      name: 'Note (web-component)'
    });
    await expect(noteWidget).toBeVisible();
    await noteWidget.click();

    const next = page.getByText('Next', { exact: true });
    await next.click();

    const addBtn = page.getByText('Add', { exact: true });
    await expect(addBtn).toBeVisible();
    await expect(addBtn).not.toBeDisabled();
    await addBtn.click();

    const widgetHost = page.locator('si-widget-host', { hasText: 'Note (web-component)' });
    await expect(widgetHost).toBeVisible();
    await widgetHost.scrollIntoViewIfNeeded();

    await si.runVisualAndA11yTests('web-component-note-widget');
  });

  test(example + ' native web-component note widget', async ({ page, si }) => {
    await si.visitExample(example, undefined);
    await openWidgetCatalog(page);

    await page.getByRole('option', { name: 'Note (native web-component)' }).click();
    await page.getByText('Next', { exact: true }).click();

    const editor = page.locator('native-note-widget-editor');
    await expect(editor).toBeVisible();
    await editor.getByRole('textbox', { name: 'Title' }).fill('Team notes');
    await editor.getByRole('textbox', { name: 'Message' }).fill('Review the launch checklist');

    const addBtn = page.getByText('Add', { exact: true });
    await expect(addBtn).toBeEnabled();
    await addBtn.click();

    const widgetHost = page.locator('si-widget-host', { has: page.locator('native-note-widget') });
    await expect(widgetHost.getByText('Team notes')).toBeVisible();
    await expect(widgetHost.locator('native-note-widget .message')).toHaveText(
      'Review the launch checklist'
    );
    await widgetHost.scrollIntoViewIfNeeded();

    await si.runVisualAndA11yTests('native-web-component-note-widget');
  });

  test(example + ' weather widget preplaced', async ({ page, si }) => {
    await si.visitExample(example, undefined);
    const weatherHost = page.locator('si-widget-host', { hasText: 'Weather' }).first();
    await weatherHost.scrollIntoViewIfNeeded();
    await expect(weatherHost.locator('.si-weather-widget-temperature')).toBeVisible();
    await si.runVisualAndA11yTests('weather-preplaced');
  });

  test(example + ' weather widget tablet', async ({ page, si }) => {
    await page.setViewportSize({ width: 768, height: 1600 });
    await si.visitExample(example, false);
    const weatherHost = page.locator('si-widget-host', { hasText: 'Weather' }).first();
    await weatherHost.scrollIntoViewIfNeeded();
    await expect(weatherHost.locator('.si-weather-widget-temperature')).toBeVisible();
    await si.runVisualAndA11yTests('weather-tablet');
  });

  test(example + ' weather widget editor', async ({ page, si }) => {
    await si.visitExample(example, undefined);
    await openWidgetCatalog(page);

    const weatherOption = page.getByRole('option', {
      name: /Weather/i
    });
    await expect(weatherOption).toBeVisible();
    await weatherOption.click();

    const next = page.getByText('Next', { exact: true });
    await next.click();
    // Wait for the editor's live preview to render the today block.
    await expect(page.locator('.si-weather-widget-temperature').first()).toBeAttached();
    // And for the Add button (only present once the editor wizard is ready).
    await expect(page.getByText('Add', { exact: true })).toBeVisible();
    await si.runVisualAndA11yTests('weather-editor');

    const locationInput = page.getByRole('textbox', { name: /^Location/ });
    await expect(locationInput).toBeVisible();
    await locationInput.fill('Munich');

    const temperatureInput = page.getByRole('textbox', { name: 'Temperature', exact: true });
    await temperatureInput.fill('19°');

    const addBtn = page.getByText('Add', { exact: true });
    await expect(addBtn).not.toBeDisabled();
    await addBtn.click();

    // Confirm the new weather instance landed on the dashboard with the
    // user-supplied temperature.
    const newWeatherHost = page
      .locator('si-widget-host')
      .filter({ has: page.locator('.si-weather-widget-temperature', { hasText: '19°' }) })
      .first();
    await newWeatherHost.scrollIntoViewIfNeeded();
    await expect(newWeatherHost).toBeVisible();
    await si.runVisualAndA11yTests('weather-added');
  });

  const openWidgetCatalog = async (page: Page): Promise<Locator> => {
    await expect(page.getByLabel('Edit')).toBeVisible();
    const editBtn = page.getByLabel('Edit');
    await editBtn.click();
    const addWidgetBtn = page.getByRole('button', { name: 'Add widget', exact: true });
    await expect(addWidgetBtn).toBeVisible();
    await addWidgetBtn.click();
    const catalog = page.locator('si-widget-catalog');
    await expect(catalog).toBeVisible();
    return catalog;
  };
});
