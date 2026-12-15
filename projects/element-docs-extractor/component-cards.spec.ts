/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { chromium, type Browser, type Page } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

const script = fileURLToPath(new URL('../../docs/_src/component-cards.js', import.meta.url));
const styles = fileURLToPath(new URL('../../docs/_src/component-cards.css', import.meta.url));

describe('component index', () => {
  let browser: Browser;
  let page: Page;

  beforeAll(async () => {
    browser = await chromium.launch();
  });

  afterAll(async () => {
    await browser?.close();
  });

  beforeEach(async () => {
    page = await browser.newPage({ viewport: { width: 720, height: 500 } });
    const cards = Array.from(
      { length: 8 },
      (_, index) =>
        `<li class="component-card"><svg class="component-card__image" viewBox="0 0 400 200"></svg><a class="component-card__title" href="#item-${index}">Item ${index}</a><p class="component-card__description">Description</p></li>`
    ).join('');
    await page.setContent(`
      <style>
        :root { --si-sys-color-border-3: #999; --si-sys-color-border-4: #ddd; }
        body { margin: 0; }
        .md-header { position: sticky; top: 0; height: 40px; }
        .component-grid:not([data-view='list']) .component-card { min-height: 180px; }
      </style>
      <header class="md-header"></header>
      <main class="md-typeset">
        <h2 id="first">First</h2><ul class="component-grid">${cards}</ul>
        <h2 id="second">Second</h2><ul class="component-grid">${cards}</ul>
      </main>
    `);
    await page.addStyleTag({ path: styles });
    await page.addScriptTag({ path: script });
  });

  afterEach(async () => {
    await page.close();
  });

  it('switches every category using one grid and list selector', async () => {
    const sections = page.locator('.component-section');
    const first = sections.nth(0);
    const second = sections.nth(1);
    const list = page.getByRole('button', { name: 'List view' });
    const grid = page.getByRole('button', { name: 'Grid view' });

    expect(await page.getByRole('group', { name: 'Component display' }).count()).toBe(1);
    expect(await grid.getAttribute('aria-pressed')).toBe('true');
    await list.focus();
    await page.keyboard.press('Space');
    expect(await second.locator('.component-grid').getAttribute('data-view')).toBe('list');
    expect(await list.getAttribute('aria-pressed')).toBe('true');
    expect(await first.locator('.component-card__image').first().isVisible()).toBe(false);
    expect(await first.locator('.component-card__description').first().isVisible()).toBe(false);
    expect(await first.getByRole('link', { name: 'Item 0' }).isVisible()).toBe(true);
    const rowPositions = await first
      .locator('.component-card')
      .evaluateAll(cards => cards.slice(0, 2).map(card => card.getBoundingClientRect().top));
    expect(rowPositions[1]).toBeGreaterThan(rowPositions[0]);

    await grid.click();
    expect(await first.locator('.component-grid').getAttribute('data-view')).toBe('grid');
    expect(await list.getAttribute('aria-pressed')).toBe('false');
    expect(await first.locator('.component-card__image').first().isVisible()).toBe(true);
    expect(await first.locator('.component-card__description').first().isVisible()).toBe(true);
    expect(await first.getByRole('link', { name: 'Item 0' }).getAttribute('href')).toBe('#item-0');
  });

  it('keeps the active category and its controls below the site header while scrolling', async () => {
    const selector = page.getByRole('group', { name: 'Component display' });
    const headers = page.locator('.component-section__header');
    const centerOffset = (index: number): Promise<number> =>
      headers.nth(index).evaluate((header, selectorName) => {
        const toggle = document
          .querySelector(`[aria-label="${selectorName}"]`)!
          .getBoundingClientRect();
        const title = header.getBoundingClientRect();
        return Math.abs(toggle.top + toggle.height / 2 - title.top - title.height / 2);
      }, 'Component display');
    expect(await centerOffset(0)).toBeLessThan(1);

    await page.evaluate(() => window.scrollTo(0, 400));
    await expect
      .poll(() => headers.first().evaluate(element => element.getBoundingClientRect().top))
      .toBe(40);

    await page.evaluate(() => {
      const second = document.querySelectorAll('.component-section')[1];
      window.scrollTo(0, second.getBoundingClientRect().top + window.scrollY + 100);
    });
    await expect
      .poll(() => headers.nth(1).evaluate(element => element.getBoundingClientRect().top))
      .toBe(40);
    expect(await selector.isVisible()).toBe(true);
    expect(
      await selector.evaluate(element => element.getBoundingClientRect().top)
    ).toBeGreaterThanOrEqual(40);
    expect(await centerOffset(1)).toBeLessThan(1);
    await selector.getByRole('button', { name: 'List view' }).click();
    expect(await page.locator('.component-grid[data-view="list"]').count()).toBe(2);
  });
});
