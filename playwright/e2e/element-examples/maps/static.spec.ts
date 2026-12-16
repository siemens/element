/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { testMap } from '../../../support/maptiler-mock';
import { expect, type StaticTestOptions } from '../../../support/test-helpers';

// To iron out platform differences.
const options: StaticTestOptions = { maxDiffPixels: 10 };

testMap('si-map/si-map-custom-popover', ({ si }) =>
  si.static({
    ...options,
    waitCallback: async page => {
      await page.getByRole('button', { name: 'Select point', exact: true }).click();
      await expect(page.getByText('This is a custom popover component.')).toBeVisible();
    }
  })
);
testMap('si-map/si-map-custom-style', ({ si }) => si.static(options));
testMap('si-map/si-map-custom-zoom-levels', ({ si }) => si.static(options));
testMap('si-map/si-map-default-style', ({ si }) => si.static(options));
testMap('si-map/si-map-grouping', ({ si }) => si.static(options));
testMap.fixme('si-map/si-map-labels', ({ si }) => si.static(options));
