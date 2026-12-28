/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import {
  test as baseTest,
  type ElementHandle,
  expect as baseExpect,
  type Page,
  type TestInfo,
  Locator
} from '@playwright/test';
import type { AxeResults, RunOptions } from 'axe-core';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { expectNoA11yViolations } from '../reporters/playwright-axe-reporter';

export const expect = baseExpect.extend({
  async toHaveBoundingBox(locator: Locator, boundingBox: { x: number; y: number }) {
    const expectation = baseExpect.poll(async () => {
      const box = await locator.boundingBox();
      if (!box) {
        return undefined;
      }
      return { x: Math.round(box.x), y: Math.round(box.y) };
    });
    try {
      await expectation.toEqual(boundingBox);
      return {
        pass: !this.isNot,
        name: 'toHaveBoundingBox',
        message: () =>
          `Expected bounding box for ${locator.toString()} not to be ${JSON.stringify(boundingBox)}`
      };
    } catch (e: any) {
      return {
        name: 'toHaveBoundingBox',
        message: () => e.message as string,
        actual: e.actual,
        pass: this.isNot
      };
    }
  }
});

const SI_EXAMPLE_NAME_ID = 'siExampleName';

const AXE_SOURCE = readFileSync(
  createRequire(import.meta.url).resolve('axe-core/axe.min.js'),
  'utf8'
);

// Excluding .header-logo is a temporary workaround as axe does not accept alt text in content style
const AXE_EXCLUDE = '.e2e-ignore-a11y, .cdk-focus-trap-anchor, .header-logo, .landing-page-logo';

export const VIEWPORTS = [
  { name: 'default', width: 0, height: 0 }, // Default, 0 will skip resizing and use the default value
  { name: 'tablet-portrait', width: 768, height: 1024 },
  { name: 'tablet-landscape', width: 1024, height: 768 }
];
export type Viewport = (typeof VIEWPORTS)[number];

export type StaticTestOptions = {
  fastForward?: number;
  settleCharts?: boolean;
  maxDiffPixels?: number;
  disabledA11yRules?: string[];
  viewports?: (Viewport | string)[];
  waitCallback?: (page: Page) => Promise<void>;
  skipAutoScaleViewport?: boolean;
  skipAriaSnapshot?: boolean;
};

// Playwright since 1.48 has the mouse cursor at 0/0 causing any element at this coordinate to be
// in hover state. This leads to unexpected state in snapshots. To work around this, simply
// move the mouse outside the viewport. Since this is executed right after loading the example,
// tests using the mouse are not affected.
const hoverFix = async (page: Page): Promise<void> => page.mouse.move(-10, -10);

class SiTestHelpers {
  private disableAnimationsTag: ElementHandle<Node> | undefined;
  private showHideTag: ElementHandle<Node> | undefined;
  private activeTheme: string | undefined;

  constructor(
    private page: Page,
    private testInfo: TestInfo
  ) {}

  /**
   * Fast-forwards Playwright's installed clock by `ms` milliseconds, flushing
   * one animation frame before and after so newly scheduled timers/clips run
   * and render cleanly.
   */
  public async fastForward(ms: number): Promise<void> {
    await this.page.evaluate(
      () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
    );
    await this.page.clock.fastForward(ms);
    await this.page.evaluate(
      () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
    );
  }

  /**
   * Flushes `ResizeObserverService`'s 100ms throttle and completes ECharts JS
   * canvas animations (`animationDuration: 700`) via Playwright's installed clock.
   */
  public async settleCharts(ms = 1000): Promise<void> {
    await this.fastForward(150);
    await this.fastForward(ms);
  }

  /**
   * Gets example name from test name and statically runs visual and a11y tests.
   */
  public async static(options?: StaticTestOptions): Promise<void> {
    const exampleName = this.testInfo.title;
    const viewports = (options?.viewports?.length ? options.viewports : ['default'])
      .map(viewport =>
        typeof viewport !== 'string' ? viewport : VIEWPORTS.find(v => v.name === viewport)
      )
      .filter(viewport => !!viewport)
      .sort((a, b) => a.width * a.height - a.height * b.height); // This ensures the default viewport is first.

    if (options?.fastForward || options?.settleCharts) {
      await this.page.clock.install();
    }

    for (const viewport of viewports) {
      const isDefaultViewport = viewport.height === 0 && viewport.width === 0;
      const specifyViewport = !isDefaultViewport || viewports.length > 1;
      const step = specifyViewport ? viewport.name : undefined;
      if (!isDefaultViewport) {
        await this.page.setViewportSize({ width: viewport.width, height: viewport.height });
      }
      await this.visitExample(exampleName, !options?.skipAutoScaleViewport);
      if (options?.waitCallback) {
        await options?.waitCallback(this.page);
      }
      if (options?.settleCharts) {
        await this.settleCharts();
      }
      if (options?.fastForward) {
        await this.fastForward(options.fastForward);
      }
      await this.runVisualAndA11yTests(step, {
        axeRulesSet: options?.disabledA11yRules?.map(item => ({ id: item, enabled: false })),
        maxDiffPixels: options?.maxDiffPixels,
        skipAriaSnapshot: options?.skipAriaSnapshot
      });
    }
  }

  public async visitExample(name: string, autoScaleViewport = false): Promise<void> {
    await test.step(
      'visitExample: ' + name,
      async () => {
        this.testInfo.annotations.push({ type: SI_EXAMPLE_NAME_ID, description: name });
        const livePreviewer = !!this.testInfo.project.metadata.livePreviewer;
        const theme = this.getThemes()[0];
        const mode = this.testInfo.project.metadata.mode;
        const urlParams = [];
        if (theme) {
          urlParams.push(`theme=${theme}`);
        }
        if (mode) {
          urlParams.push(`mode=${mode}`);
        }
        if (livePreviewer) {
          urlParams.push(`e=${encodeURIComponent(name)}`);
        }
        const urlParamsString = urlParams.length ? '?' + urlParams.join('&') : '';
        const newHash = livePreviewer
          ? `#/viewer/viewer${urlParamsString}`
          : `#/${name}${urlParamsString}`;
        await this.page.goto(newHash);
        this.activeTheme = theme;
        await hoverFix(this.page);

        if (livePreviewer) {
          await expect(
            this.page.locator(`si-live-preview-renderer[data-example*="${name}"]`)
          ).toBeVisible();
          await expect(this.page.locator('.live-preview-done')).toBeVisible();
        }

        // Fonts are only requested once used, so this must happen after the example was rendered.
        // Otherwise, the size below may be measured with the fallback font.
        await this.page.evaluate(() => document.fonts.ready);

        if (autoScaleViewport) {
          const height = await this.page.evaluate(() => document.body.scrollHeight);
          const width = await this.page.evaluate(() => document.body.scrollWidth);
          const viewportSize = this.page.viewportSize();
          if (!viewportSize || viewportSize.height < height || viewportSize.width < width) {
            await this.page.setViewportSize({
              height: Math.max(height, viewportSize?.height ?? 0),
              width: Math.max(width, viewportSize?.width ?? 0)
            });
          }
        }
      },
      { box: true }
    );
  }

  public async runVisualAndA11yTests(
    step?: string,
    options?: {
      axeRulesSet?: (string | { id: string; enabled: boolean })[];
      skipAriaSnapshot?: boolean;
      maxDiffPixels?: number;
      snapshotDelay?: number;
      fullPage?: boolean;
    }
  ): Promise<void> {
    const example = this.getExampleName() ?? this.testInfo.title;
    const testName = this.makeTestName(example, step);
    const themes = this.getThemes();
    const isMultiTheme = themes.length > 1;
    const projectSlug = this.testInfo.project.name.replace(/\//g, '-');
    const themeLoop = isMultiTheme ? themes : [themes[0] ?? ''];

    await test.step(
      'runVisualAndA11yTests: ' + testName,
      async () => {
        try {
          // force animations off for both A11y and VRT
          await this.enableDisableAnimations(this.page, false);

          if (this.testInfo.project.metadata.isVrt) {
            try {
              await this.waitForAllAnimationsToComplete();
              await this.showHideIgnores(this.page, false, options?.snapshotDelay);
              for (const theme of themeLoop) {
                if (await this.switchTheme(theme)) {
                  await this.waitForAllAnimationsToComplete();
                }
                const screenshotName = isMultiTheme
                  ? `${testName}-${projectSlug}-${theme}.png`
                  : `${testName}.png`;
                const capture = async (): Promise<void> => {
                  await expect(this.page).toHaveScreenshot(screenshotName, {
                    maxDiffPixels: options?.maxDiffPixels,
                    fullPage: options?.fullPage ?? true
                  });
                };
                if (isMultiTheme) {
                  await test.step(`screenshot (${theme})`, capture, { box: true });
                } else {
                  await capture();
                }
              }
            } finally {
              await this.showHideIgnores(this.page, true);
            }

            if (!options?.skipAriaSnapshot) {
              await expect(this.page.locator('body')).toMatchAriaSnapshot({
                name: testName + '.yaml'
              });
            }
          }

          if (this.testInfo.project.metadata.isA11y) {
            // Start with the theme that is still active from the screenshots to avoid extra switches.
            for (const theme of [...themeLoop].reverse()) {
              await this.switchTheme(theme);
              const check = async (): Promise<void> => {
                await this.runA11yCheck(testName, options?.axeRulesSet);
              };
              if (isMultiTheme) {
                await test.step(`a11y (${theme})`, check, { box: true });
              } else {
                await check();
              }
            }
          }
          await this.switchTheme(themeLoop[0]);
        } finally {
          await this.enableDisableAnimations(this.page, true);
        }
      },
      { box: true }
    );
  }

  private getThemes(): string[] {
    const { themes, theme } = this.testInfo.project.metadata as {
      themes?: string[];
      theme?: string;
    };
    if (themes?.length) {
      return themes;
    }
    return theme ? [theme] : [];
  }

  /** Switches the theme in place. Resolves to `false` if the theme is already active. */
  private async switchTheme(theme: string): Promise<boolean> {
    if (!theme || theme === this.activeTheme) {
      return false;
    }
    await this.page.evaluate(async nextTheme => {
      const dark = nextTheme === 'dark';
      document.documentElement.classList.toggle('app--dark', dark);
      document.documentElement.classList.toggle('app--light', nextTheme === 'light');
      let colorSchemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
      if (!colorSchemeMeta) {
        colorSchemeMeta = document.createElement('meta');
        colorSchemeMeta.name = 'color-scheme';
        document.head.append(colorSchemeMeta);
      }
      colorSchemeMeta.content = nextTheme;
      document.querySelectorAll('element-overlay-root').forEach(element => {
        element.classList.toggle('app--dark', dark);
        (element as HTMLElement).style.setProperty('color-scheme', nextTheme);
      });
      window.dispatchEvent(
        new CustomEvent('theme-switch', {
          detail: { dark, colorScheme: nextTheme }
        })
      );
      // Allow macrotasks (e.g. ECharts legend colors) and render frames to flush.
      await new Promise<void>(resolve =>
        setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())), 0)
      );
    }, theme);
    this.activeTheme = theme;
    return true;
  }

  private async runA11yCheck(
    testName: string,
    axeRulesOption?: (string | { id: string; enabled: boolean })[]
  ): Promise<void> {
    let axeRulesSet = axeRulesOption ?? [];
    const rules = axeRulesSet
      .filter(
        item => typeof item === 'string' || (typeof item === 'object' && item?.enabled === true)
      )
      .map(item => (typeof item === 'object' ? item.id : item));

    if (
      !!process.env.PLAYWRIGHT_a11y_all &&
      process.env.PLAYWRIGHT_a11y_all.toLocaleLowerCase() !== 'false'
    ) {
      // Only use global disabled rules.
      axeRulesSet = [];
    }

    const disabledRules = [
      'landmark-one-main',
      'page-has-heading-one',
      'region',
      ...axeRulesSet
        .filter(item => typeof item === 'object' && item?.enabled === false)
        .map(item => (typeof item === 'object' ? item.id : item))
    ];
    const violations = await this.runAxe({
      // Skips the expensive node serialization for passed and incomplete rules.
      resultTypes: ['violations'],
      rules: Object.fromEntries(disabledRules.map(id => [id, { enabled: false }])),
      ...(rules.length ? { runOnly: { type: 'rule', values: rules } } : {})
    });
    await expectNoA11yViolations(this.testInfo, violations, testName);
  }

  /**
   * Runs axe directly in the page instead of using `@axe-core/playwright`. The latter re-injects
   * the axe source and opens an additional blank page for every single run, which takes
   * considerably longer than the actual checks.
   */
  private async runAxe(options: RunOptions): Promise<AxeResults['violations']> {
    // axe needs to be present in all frames to include their content.
    for (const frame of this.page.frames()) {
      if (!(await frame.evaluate(() => 'axe' in window))) {
        await frame.evaluate(AXE_SOURCE);
      }
    }
    return this.page.evaluate(
      async ({ exclude, runOptions }) => {
        const { axe } = window as unknown as { axe: typeof import('axe-core') };
        return (await axe.run({ exclude }, runOptions)).violations;
      },
      { exclude: [AXE_EXCLUDE], runOptions: options }
    );
  }

  public async waitForAllAnimationsToComplete(threshold = 0): Promise<void> {
    await this.page.waitForFunction(
      count => window.document.getAnimations().length <= count,
      threshold
    );
  }
  /**
   * Get the example name set by `visitExample`.
   */
  public getExampleName(): string | undefined {
    return this.testInfo.annotations.find(result => result.type === SI_EXAMPLE_NAME_ID)
      ?.description;
  }

  public async getDescription(locator: Locator): Promise<Locator> {
    const describedBy = await locator.getAttribute('aria-describedby');
    return this.page.locator(`#${describedBy}`);
  }

  private async enableDisableAnimations(page: Page, show: boolean): Promise<void> {
    await this.disableAnimationsTag?.evaluate(element => element.parentNode?.removeChild(element));
    await this.disableAnimationsTag?.dispose();
    this.disableAnimationsTag = undefined;
    if (!show) {
      this.disableAnimationsTag = await page.addStyleTag({
        content: `*, *:before, *:after {
  transition-property: none !important;
  animation: none !important;
}`
      });
    }
  }

  private async showHideIgnores(page: Page, show: boolean, delay?: number): Promise<void> {
    await this.showHideTag?.evaluate(element => element.parentNode?.removeChild(element));
    await this.showHideTag?.dispose();
    this.showHideTag = undefined;
    if (!show) {
      this.showHideTag = await page.addStyleTag({
        content: `.e2e-ignore { display: none; }`
      });
      if (delay) {
        await page.waitForTimeout(delay);
      }
    }
  }

  private makeTestName(example: string, step?: string): string {
    // this is so that we have filenames that make sense
    let testName = example.replace(/\//g, '--');
    if (step) {
      testName += `--${step}`;
    }
    return testName;
  }
}

export const test = baseTest.extend<{
  si: SiTestHelpers;
}>({
  si: [
    async ({ page }, use, testInfo) => await use(new SiTestHelpers(page, testInfo)),
    { box: true }
  ]
});
