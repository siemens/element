/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
  computeShardConfig,
  type EsbuildMetafile,
  isIgnoredPath,
  resolveAffectedE2e
} from './resolver';

const writeFixtureFile = (rootDir: string, relPath: string, content: string): void => {
  const fullPath = path.join(rootDir, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content);
};

describe('affected-e2e resolver', () => {
  let rootDir: string;
  let metafile: EsbuildMetafile;

  beforeAll(() => {
    rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'affected-e2e-test-'));

    // Global stylesheet importing a library global style and partial chain.
    writeFixtureFile(
      rootDir,
      'src/styles.scss',
      `@use '@siemens/element-ng/element-ng';\n@use '@siemens/element-ng/maplibre/styles';\n`
    );
    writeFixtureFile(rootDir, 'projects/element-ng/element-ng.scss', `.global-overlay {}\n`);
    writeFixtureFile(
      rootDir,
      'projects/element-ng/maplibre/styles/_index.scss',
      `@forward './maplibre-gl';\n`
    );
    writeFixtureFile(
      rootDir,
      'projects/element-ng/maplibre/styles/maplibre-gl.scss',
      `.maplibre {}\n`
    );

    // Component A (badge) with external HTML and SCSS.
    writeFixtureFile(
      rootDir,
      'projects/element-ng/badge/si-badge.component.ts',
      `
        import { Component } from '@angular/core';
        @Component({
          selector: 'si-badge',
          templateUrl: './si-badge.component.html',
          styleUrl: './si-badge.component.scss'
        })
        export class SiBadgeComponent {}
      `
    );
    writeFixtureFile(rootDir, 'projects/element-ng/badge/si-badge.component.html', `<span />`);
    writeFixtureFile(rootDir, 'projects/element-ng/badge/si-badge.component.scss', `.badge {}`);
    writeFixtureFile(
      rootDir,
      'projects/element-ng/badge/index.ts',
      `export * from './si-badge.component';`
    );

    // Component B (card) using styleUrls array + SCSS partial + consumed by dashboards-demo.
    writeFixtureFile(rootDir, 'projects/element-ng/card/_card-vars.scss', `$card-padding: 1rem;`);
    writeFixtureFile(
      rootDir,
      'projects/element-ng/card/si-card.component.scss',
      `@use './card-vars';\n.card { padding: card-vars.$card-padding; }`
    );
    writeFixtureFile(
      rootDir,
      'projects/element-ng/card/si-card.component.ts',
      `
        import { Component } from '@angular/core';
        @Component({
          selector: 'si-card',
          templateUrl: './si-card.component.html',
          styleUrls: ['./si-card.component.scss']
        })
        export class SiCardComponent {}
      `
    );
    writeFixtureFile(rootDir, 'projects/element-ng/card/si-card.component.html', `<div />`);
    writeFixtureFile(
      rootDir,
      'projects/element-ng/card/index.ts',
      `export * from './si-card.component';`
    );

    // Orphan unreferenced template & stylesheet for fail-safe tests.
    writeFixtureFile(rootDir, 'projects/element-ng/badge/orphan.html', `<div />`);
    writeFixtureFile(rootDir, 'projects/element-ng/badge/orphan.scss', `.orphan {}`);

    // Maps component.
    writeFixtureFile(
      rootDir,
      'projects/maps-ng/src/si-map.component.ts',
      `export class SiMapComponent {}`
    );
    writeFixtureFile(
      rootDir,
      'projects/maps-ng/src/public-api.ts',
      `export * from './si-map.component';`
    );

    // Dashboards-ng & dashboards-demo importing @siemens/element-ng/card.
    writeFixtureFile(
      rootDir,
      'projects/dashboards-ng/src/grid.component.ts',
      `export class SiGridComponent {}`
    );
    writeFixtureFile(
      rootDir,
      'projects/dashboards-demo/src/app/app.component.ts',
      `import { SiCardComponent } from '@siemens/element-ng/card';\nexport const x = SiCardComponent;\n`
    );

    // Examples.
    writeFixtureFile(rootDir, 'src/app/examples/badges/badges.ts', `export class BadgesSample {}`);
    writeFixtureFile(rootDir, 'src/app/examples/si-card/si-card.ts', `export class CardSample {}`);
    writeFixtureFile(
      rootDir,
      'src/app/examples/si-card/si-action-card.ts',
      `export class ActionCardSample {}`
    );
    writeFixtureFile(
      rootDir,
      'src/app/examples/si-map/si-map-custom-popover.ts',
      `export class MapPopoverSample {}`
    );
    writeFixtureFile(
      rootDir,
      'src/app/examples/si-map/si-map-custom-popover-onhover.ts',
      `export class MapPopoverHoverSample {}`
    );
    writeFixtureFile(
      rootDir,
      'src/app/examples/si-formly/dynamic-form-custom-wrapper.ts',
      `export class CustomWrapper {}`
    );
    writeFixtureFile(
      rootDir,
      'src/app/examples/untested/untested.ts',
      `export class UntestedSample {}`
    );

    // Playwright specs (static, maps static, custom, dashboards).
    writeFixtureFile(
      rootDir,
      'playwright/e2e/element-examples/static.spec.ts',
      [
        `import { test } from '../../support/test-helpers';`,
        ``,
        `test('badges/badges', ({ si }) => si.static());`,
        `test('si-card/si-card', ({ si }) => si.static());`,
        `test('si-card/si-action-card', ({ si }) => si.static());`
      ].join('\n')
    );
    writeFixtureFile(
      rootDir,
      'playwright/e2e/element-examples/maps/static.spec.ts',
      [
        `import { testMap } from '../../../support/maptiler-mock';`,
        ``,
        `testMap('si-map/si-map-custom-popover', ({ si }) => si.static());`,
        `testMap('si-map/si-map-custom-popover-onhover', ({ si }) => si.static());`
      ].join('\n')
    );
    writeFixtureFile(
      rootDir,
      'playwright/e2e/element-examples/si-action-card.spec.ts',
      [
        `import { test } from '../../support/test-helpers';`,
        `const example = 'si-card/si-action-card';`,
        `test(example, async ({ si }) => { await si.visitExample(example); });`
      ].join('\n')
    );
    writeFixtureFile(
      rootDir,
      'playwright/e2e/dashboards-demo/dashboard.spec.ts',
      `import { test } from '../../support/test-helpers';\ntest('dashboard', async () => {});`
    );

    // Synthetic esbuild metafile mirroring real Angular/esbuild stats.json structure.
    metafile = {
      inputs: {
        'src/main.ts': {
          imports: [{ path: 'src/app/app.config.ts' }]
        },
        'src/app/app.config.ts': {
          imports: [
            { path: 'projects/element-ng/card/index.ts' },
            { path: 'projects/live-preview/public-api.ts' },
            { path: 'src/app/examples/si-formly/dynamic-form-custom-wrapper.ts' },
            {
              path: 'live-preview-component-loader:@siemens/live-preview/component-loader?root=src'
            }
          ]
        },
        'live-preview-component-loader:@siemens/live-preview/component-loader?root=src': {
          imports: [
            { path: 'src/app/examples/badges/badges.ts' },
            { path: 'src/app/examples/si-card/si-card.ts' },
            { path: 'src/app/examples/si-card/si-action-card.ts' },
            { path: 'src/app/examples/si-map/si-map-custom-popover.ts' },
            { path: 'src/app/examples/si-map/si-map-custom-popover-onhover.ts' },
            { path: 'src/app/examples/untested/untested.ts' }
          ]
        },
        'projects/live-preview/public-api.ts': {
          imports: [{ path: 'projects/element-ng/card/index.ts' }]
        },
        'projects/element-ng/badge/si-badge.component.ts': { imports: [] },
        'projects/element-ng/badge/index.ts': {
          imports: [{ path: 'projects/element-ng/badge/si-badge.component.ts' }]
        },
        'projects/element-ng/card/si-card.component.ts': { imports: [] },
        'projects/element-ng/card/index.ts': {
          imports: [{ path: 'projects/element-ng/card/si-card.component.ts' }]
        },
        'projects/maps-ng/src/si-map.component.ts': { imports: [] },
        'projects/maps-ng/src/public-api.ts': {
          imports: [{ path: 'projects/maps-ng/src/si-map.component.ts' }]
        },
        'src/app/examples/badges/badges.ts': {
          imports: [{ path: 'projects/element-ng/badge/index.ts' }]
        },
        'src/app/examples/si-card/si-card.ts': {
          imports: [{ path: 'projects/element-ng/card/index.ts' }]
        },
        'src/app/examples/si-card/si-action-card.ts': {
          imports: [{ path: 'projects/element-ng/card/index.ts' }]
        },
        'src/app/examples/si-map/si-map-custom-popover.ts': {
          imports: [{ path: 'projects/maps-ng/src/public-api.ts' }]
        },
        'src/app/examples/si-map/si-map-custom-popover-onhover.ts': {
          imports: [{ path: 'projects/maps-ng/src/public-api.ts' }]
        },
        'src/app/examples/si-formly/dynamic-form-custom-wrapper.ts': { imports: [] },
        'src/app/examples/untested/untested.ts': { imports: [] }
      }
    };
  });

  afterAll(() => {
    fs.rmSync(rootDir, { recursive: true, force: true });
  });

  it('skips E2E for explicitly ignored paths (docs, unit tests, schematics, icon-viewer, agents)', () => {
    const plan = resolveAffectedE2e({
      rootDir,
      metafile,
      changedFiles: [
        'docs/components/badge.md',
        'projects/angular-api-docs-extractor/src/index.ts',
        'projects/angular-api-docs-zensical/plugin.py',
        'projects/icon-viewer/src/main.ts',
        'projects/element-ng/schematics/ng-update/index.ts',
        'projects/element-ng/badge/si-badge.component.spec.ts',
        'README.md',
        '.agents/skills/testing/SKILL.md',
        'skills/example/SKILL.md'
      ]
    });

    expect(plan.mode).toBe('skip');
    expect(plan.targets).toHaveLength(0);
    expect(plan.projects).toHaveLength(0);
    expect(plan.shards).toEqual([1]);
    expect(plan.ignoredFiles).toHaveLength(9);
  });

  it('does not ignore Playwright E2E spec files under playwright/', () => {
    expect(isIgnoredPath('playwright/e2e/element-examples/si-action-card.spec.ts')).toBe(false);
    expect(isIgnoredPath('projects/element-ng/badge/si-badge.component.spec.ts')).toBe(true);
  });

  it('resolves a component .ts, .html, and .scss change to exact static line target', () => {
    for (const file of [
      'projects/element-ng/badge/si-badge.component.ts',
      'projects/element-ng/badge/si-badge.component.html',
      'projects/element-ng/badge/si-badge.component.scss'
    ]) {
      const plan = resolveAffectedE2e({ rootDir, metafile, changedFiles: [file] });
      expect(plan.mode).toBe('affected');
      expect(plan.projects).toEqual(['element-examples/*']);
      expect(plan.targets).toEqual(['playwright/e2e/element-examples/static.spec.ts:3']);
      expect(plan.shards).toEqual([1]);
    }
  });

  it('resolves transitive SCSS partials, stops at app shell boundary, and includes dashboards-demo when imported', () => {
    const plan = resolveAffectedE2e({
      rootDir,
      metafile,
      changedFiles: ['projects/element-ng/card/_card-vars.scss']
    });

    expect(plan.mode).toBe('affected');
    // Card is imported by dashboards-demo, so dashboards projects are included;
    // badges/badges and maps are NOT dragged in despite app.config.ts importing card/index.ts.
    expect(plan.projects).toEqual([
      'element-examples/*',
      'dashboards-demo/*',
      'dashboards-demo-esm/*'
    ]);
    expect(plan.targets).toEqual([
      'playwright/e2e/element-examples/si-action-card.spec.ts',
      'playwright/e2e/element-examples/static.spec.ts:4',
      'playwright/e2e/element-examples/static.spec.ts:5',
      'playwright/e2e/dashboards-demo/dashboard.spec.ts'
    ]);
  });

  it('falls back to full suite when a library SCSS is imported by global styles or unresolved', () => {
    for (const file of [
      'projects/element-ng/element-ng.scss',
      'projects/element-ng/maplibre/styles/maplibre-gl.scss',
      'projects/element-ng/badge/orphan.scss',
      'projects/element-ng/badge/orphan.html'
    ]) {
      const plan = resolveAffectedE2e({ rootDir, metafile, changedFiles: [file] });
      expect(plan.mode).toBe('full');
      expect(plan.shards).toEqual([1, 2, 3]);
    }
  });

  it.each([
    'src/assets/i18n/element-ng/en.json',
    'src/assets/images/logo.svg',
    'src/assets/sample-markdown.md',
    'src/assets/floor.geojson',
    'projects/element-ng/translate/si-element-ng-translatable-keys.interface.ts',
    'projects/dashboards-ng/translate/si-dashboards-ng-translatable-keys.interface.ts',
    'projects/element-translate-ng/translate/si-translate.pipe.ts',
    'projects/element-translate-cli/src/index.ts',
    'projects/element-theme/src/styles/variables/si-sys-variables.scss',
    'projects/live-preview/components/si-example-viewer.ts',
    'projects/element-ng/theme/si-theme.service.ts',
    'projects/element-ng/localization/si-locale.service.ts',
    'src/styles.scss',
    'src/app/app.config.ts',
    'src/index.html',
    'playwright.config.ts',
    'playwright/support/test-helpers.ts',
    'playwright/reporters/playwright-axe-reporter.ts',
    'angular.json',
    'tsconfig.json',
    'package.json',
    'pnpm-lock.yaml',
    '.github/workflows/build-and-test.yaml',
    'src/app/examples/si-formly/dynamic-form-custom-wrapper.ts',
    'some-new-unrecognized-dir/file.ts'
  ])('triggers full suite for global/fallback path: %s', file => {
    const plan = resolveAffectedE2e({ rootDir, metafile, changedFiles: [file] });
    expect(plan.mode).toBe('full');
    expect(plan.fullSuiteTriggers).toHaveLength(1);
    expect(plan.shardTotal).toBe(3);
  });

  it('narrows dashboards-ng and dashboards-demo changes to dashboards-demo projects', () => {
    for (const file of [
      'projects/dashboards-ng/src/grid.component.ts',
      'projects/dashboards-demo/src/app/app.component.ts'
    ]) {
      const plan = resolveAffectedE2e({ rootDir, metafile, changedFiles: [file] });
      expect(plan.mode).toBe('affected');
      expect(plan.projects).toEqual(['dashboards-demo/*', 'dashboards-demo-esm/*']);
      expect(plan.targets).toEqual(['playwright/e2e/dashboards-demo/dashboard.spec.ts']);
    }
  });

  it('maps static snapshot files using longest prefix match and deduplicates whole spec edits', () => {
    const hoverSnapPlan = resolveAffectedE2e({
      rootDir,
      metafile,
      changedFiles: [
        'playwright/snapshots/maps/static.spec.ts-snapshots/si-map--si-map-custom-popover-onhover-element-examples-chromium-dark-linux.png'
      ]
    });
    expect(hoverSnapPlan.mode).toBe('affected');
    expect(hoverSnapPlan.targets).toEqual([
      'playwright/e2e/element-examples/maps/static.spec.ts:4'
    ]);

    const dedupPlan = resolveAffectedE2e({
      rootDir,
      metafile,
      changedFiles: [
        'projects/element-ng/badge/si-badge.component.ts',
        'playwright/e2e/element-examples/static.spec.ts'
      ]
    });
    expect(dedupPlan.mode).toBe('affected');
    expect(dedupPlan.targets).toEqual(['playwright/e2e/element-examples/static.spec.ts']);
  });

  it('handles deleted files safely (deleted spec ignored, deleted snapshot runs surviving spec, deleted asset runs full)', () => {
    const deletedSpecPlan = resolveAffectedE2e({
      rootDir,
      metafile,
      changedFiles: [
        'playwright/e2e/element-examples/removed.spec.ts',
        'playwright/snapshots/removed.spec.ts-snapshots/removed.yaml'
      ]
    });
    expect(deletedSpecPlan.mode).toBe('skip');

    const deletedSnapWithSurvivingSpec = resolveAffectedE2e({
      rootDir,
      metafile,
      changedFiles: [
        'playwright/snapshots/si-action-card.spec.ts-snapshots/si-card--si-action-card.yaml'
      ]
    });
    expect(deletedSnapWithSurvivingSpec.mode).toBe('affected');
    expect(deletedSnapWithSurvivingSpec.targets).toEqual([
      'playwright/e2e/element-examples/si-action-card.spec.ts'
    ]);

    const deletedAssetPlan = resolveAffectedE2e({
      rootDir,
      metafile,
      changedFiles: ['src/assets/images/deleted-logo.svg']
    });
    expect(deletedAssetPlan.mode).toBe('full');
  });

  it('skips when an edited example has no Playwright test', () => {
    const plan = resolveAffectedE2e({
      rootDir,
      metafile,
      changedFiles: ['src/app/examples/untested/untested.ts']
    });
    expect(plan.mode).toBe('skip');
    expect(plan.affectedExamples).toEqual(['untested/untested']);
  });

  it('scales shard counts cleanly across full, skip, and affected workloads', () => {
    expect(computeShardConfig('full', [], [])).toEqual({ shards: [1, 2, 3], shardTotal: 3 });
    expect(computeShardConfig('skip', [], [])).toEqual({ shards: [1], shardTotal: 1 });
    expect(
      computeShardConfig(
        'affected',
        ['element-examples/*'],
        ['playwright/e2e/element-examples/static.spec.ts:3']
      )
    ).toEqual({ shards: [1], shardTotal: 1 });
    expect(
      computeShardConfig(
        'affected',
        ['dashboards-demo/*', 'dashboards-demo-esm/*'],
        ['playwright/e2e/dashboards-demo/dashboard.spec.ts']
      )
    ).toEqual({ shards: [1, 2], shardTotal: 2 });
    expect(
      computeShardConfig(
        'affected',
        ['element-examples/*'],
        ['playwright/e2e/element-examples/static.spec.ts']
      )
    ).toEqual({ shards: [1, 2, 3], shardTotal: 3 });
  });
});
