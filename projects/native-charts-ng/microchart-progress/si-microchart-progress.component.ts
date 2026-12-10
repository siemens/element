/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, input } from '@angular/core';

export interface MicrochartProgressSeries {
  /** Value in percent */
  valuePercent: number;
  /**
   * Use a data-color. See: {@link https://element.siemens.io/fundamentals/colors/data-visualization-colors/#tokens}
   *
   * @example "si-sys-color-data-categorical-10"
   */
  colorToken: string;
}

/**
 * @figmaMainComponentId 21455:48896
 */
@Component({
  selector: 'si-microchart-progress',
  templateUrl: './si-microchart-progress.component.html',
  styleUrl: './si-microchart-progress.component.scss',
  host: {
    role: 'progressbar',
    '[attr.aria-valuenow]': 'series().valuePercent',
    '[attr.aria-valuemin]': '0',
    '[attr.aria-valuemax]': '100',
    '[attr.aria-valuetext]': 'series().valuePercent + "%"'
  }
})
export class SiMicrochartProgressComponent {
  /**
   * Microchart progress series.
   * Example series can be:
   * @example
   * ```ts
   * Series: MicrochartProgressSeries = { valuePercent: 80, colorToken: 'si-sys-color-data-categorical-7' };
   * ```
   */
  readonly series = input.required<MicrochartProgressSeries>();
  /**
   * Progress bar width in pixels.
   *
   * @defaultValue 64
   */
  readonly barWidth = input<number>(64);
  /**
   * Progress bar height in pixels.
   *
   * @defaultValue 4
   */
  readonly barHeight = input<number>(4);
}
