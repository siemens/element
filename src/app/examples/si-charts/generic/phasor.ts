/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, computed, signal } from '@angular/core';
import { applyEach, form, FormField, min } from '@angular/forms/signals';
import { SiChartComponent } from '@siemens/charts-ng/chart';
import { echarts, EChartOption, LineSeriesOption } from '@siemens/charts-ng/common';
import { SiResizeObserverDirective } from '@siemens/element-ng/resize-observer';

interface Phasor {
  name: string;
  /** Magnitude in p.u. */
  magnitude: number;
  /** Phase angle in degrees, counter-clockwise from the positive x-axis. */
  phase: number;
}

const finite = (value: number): number => (Number.isFinite(value) ? value : 0);

// Open arrowhead pointing up, centered on the phasor tip.
const arrowHead = 'path://M0,4.6L5,0L10,4.6L10,6.6L5,2L0,6.6Z';
// Distance from the phasor tip to the center of its label.
const labelDistance = 18;

@Component({
  selector: 'app-sample',
  imports: [FormField, SiChartComponent, SiResizeObserverDirective],
  templateUrl: './phasor.html',
  host: { class: 'p-5' }
})
export class SampleComponent {
  // Same order as the `phasor` chart palette, used for the color dots in the table.
  protected readonly colorTokens = [1, 5, 7, 14, 3, 12, 13, 16].map(
    i => `var(--si-sys-color-data-categorical-${i})`
  );

  protected readonly phasors = signal<Phasor[]>([
    { name: 'G1', magnitude: 1, phase: 0 },
    { name: 'G2', magnitude: 0.82, phase: 12 },
    { name: 'G3', magnitude: 0.74, phase: 24 },
    { name: 'G4', magnitude: 0.95, phase: 172 },
    { name: 'G5', magnitude: 0.4, phase: 205 }
  ]);

  protected readonly phasorForm = form(this.phasors, path => {
    applyEach(path, item => {
      min(item.magnitude, 0);
    });
  });

  protected readonly chartOptions = computed<EChartOption>(() => {
    const phasors = this.phasors().map(p => ({
      name: p.name,
      magnitude: finite(p.magnitude),
      phase: finite(p.phase)
    }));
    // The outer circle is 1 p.u., larger values scale the plot to the maximum.
    const maxMagnitude = Math.max(1, ...phasors.map(p => p.magnitude));

    // Polar data is [radius, angle]: a line from the origin to an open arrowhead,
    // rotated along the phasor (the arrowhead points up by default).
    const series = phasors.map<LineSeriesOption>(({ name, magnitude, phase }) => {
      const rad = (phase * Math.PI) / 180;
      return {
        name,
        type: 'line',
        coordinateSystem: 'polar',
        lineStyle: { width: 2, cap: 'round' },
        emphasis: { focus: 'series', lineStyle: { width: 3 } },
        blur: { lineStyle: { opacity: 0.3 }, itemStyle: { opacity: 0.3 }, label: { opacity: 0.3 } },
        data: [
          { value: [0, phase], symbol: 'none' },
          {
            value: [magnitude, phase],
            symbol: arrowHead,
            symbolSize: [10, 6.6],
            symbolRotate: phase - 90,
            label: {
              show: true,
              formatter: name,
              position: ['50%', '50%'],
              offset: [Math.cos(rad) * labelDistance, -Math.sin(rad) * labelDistance],
              align: 'center',
              verticalAlign: 'middle',
              fontSize: 12,
              fontWeight: 600
            }
          }
        ]
      };
    });

    return {
      tooltip: {
        trigger: 'item',
        formatter: ({ seriesIndex }: { seriesIndex: number }) => {
          const { name, magnitude, phase } = phasors[seriesIndex];
          return `<strong>${echarts.format.encodeHTML(name)}</strong><br>${magnitude} p.u. · ${phase}°`;
        }
      },
      polar: { radius: '70%', center: ['50%', '50%'] },
      angleAxis: {
        type: 'value',
        min: 0,
        max: 360,
        interval: 30,
        startAngle: 0,
        clockwise: false,
        axisTick: { show: false },
        axisLabel: {
          margin: 26,
          showMinLabel: false,
          showMaxLabel: true,
          formatter: (value: number) => (value % 90 === 0 ? `${value % 360}°` : '')
        }
      },
      radiusAxis: {
        type: 'value',
        min: 0,
        max: maxMagnitude,
        interval: maxMagnitude / 4,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          align: 'right',
          verticalAlign: 'top',
          margin: 4,
          formatter: (value: number) =>
            value === maxMagnitude / 2 || value === maxMagnitude ? value.toFixed(1) : ''
        }
      },
      series
    };
  });
}
