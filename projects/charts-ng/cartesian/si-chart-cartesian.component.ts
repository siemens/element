/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { ChangeDetectionStrategy, Component, input, OnChanges, SimpleChanges } from '@angular/core';
import {
  echarts,
  GridComponentOption,
  LegendComponentOption,
  TooltipComponentOption,
  SiChartBaseComponent,
  ChartXAxis,
  ChartYAxis,
  DataZoomRange,
  SeriesUpdate
} from '@siemens/charts-ng/common';
import {
  CustomLegend,
  CustomLegendProps,
  SiCustomLegendComponent
} from '@siemens/charts-ng/custom-legend';
import { SiChartLoadingSpinnerComponent } from '@siemens/charts-ng/loading-spinner';
import { BarChart, LineChart, ScatterChart, CandlestickChart, HeatmapChart } from 'echarts/charts';
import {
  LegendComponent,
  GridComponent,
  DataZoomComponent,
  VisualMapComponent,
  ToolboxComponent,
  BrushComponent,
  MarkAreaComponent,
  MarkLineComponent,
  MarkPointComponent,
  AxisPointerComponent,
  DatasetComponent
} from 'echarts/components';
import { LegacyGridContainLabel } from 'echarts/features';

import {
  CartesianChartData,
  CartesianChartSeries,
  SubchartGrid
} from './si-chart-cartesian.interfaces';

echarts.use([
  BarChart,
  LineChart,
  ScatterChart,
  CandlestickChart,
  HeatmapChart,
  DatasetComponent,
  LegendComponent,
  GridComponent,
  DataZoomComponent,
  VisualMapComponent,
  ToolboxComponent,
  BrushComponent,
  MarkAreaComponent,
  MarkLineComponent,
  MarkPointComponent,
  AxisPointerComponent,
  LegacyGridContainLabel
]);

interface FormatTooltipParameter {
  axisValueLabel?: string;
  componentSubType?: string;
  name?: string;
  seriesName?: string;
  value?: string | number | (string | number)[];
  percent?: number;
  encode?: {
    value?: number[];
    y?: number[];
  };
  data?: {
    name?: string;
  };
  axisValue?: string | number;
}

@Component({
  selector: 'si-chart-cartesian',
  imports: [SiCustomLegendComponent, SiChartLoadingSpinnerComponent],
  templateUrl: '../common/si-chart-base.component.html',
  styleUrl: '../common/si-chart-base.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class SiChartCartesianComponent extends SiChartBaseComponent implements OnChanges {
  /** The series for the chart. */
  readonly series = input<CartesianChartSeries[]>();
  /** Grid definitions for rendering series in subcharts. */
  readonly subChartGrids = input<SubchartGrid[]>();
  /** The y axis in cartesian(rectangular) coordinate. */
  readonly yAxis = input<ChartYAxis | ChartYAxis[]>();
  /** The x axis in cartesian(rectangular) coordinate. */
  readonly xAxis = input<ChartXAxis | ChartXAxis[]>();
  /**
   * The content formatter of the tooltip's floating layer, supporting string templates and callbacks.
   * Custom formatters are responsible for escaping untrusted values with `echarts.format.encodeHTML`
   * before inserting them into HTML. Built-in formatters display names and values as plain text.
   * See {@link https://echarts.apache.org/en/option.html#tooltip.formatter}.
   */
  readonly tooltipFormatter = input<TooltipComponentOption['formatter']>();
  /**
   * Used to display the chart as a stacked one.
   *
   * @defaultValue false
   */
  readonly stacked = input(false);
  /** Whether brush zoom mode is enabled. */
  readonly zoomMode = input<boolean>();

  // Used to toggle different chart types
  override ngOnChanges(changes: SimpleChanges<unknown>): void {
    if (changes.zoomMode) {
      this.setZoomMode();
    }
    if (changes.stacked) {
      changes.forceAll = changes.stacked;
    }
    if (changes.subChartGrids) {
      changes.forceAll = changes.subChartGrids;
    }
    super.ngOnChanges(changes);
  }
  private formatTooltip(p: FormatTooltipParameter | FormatTooltipParameter[]): string {
    const params = Array.isArray(p) ? p : [p];
    const label: string = params[0]?.axisValueLabel ?? '';

    let html = echarts.format.encodeHTML(label);
    for (const series of params) {
      const isCandle = series.componentSubType === 'candlestick';
      const isPie = series.componentSubType === 'pie';
      const useName = series.name != series.axisValue;
      const name = isPie
        ? (series.data?.name ?? '')
        : useName
          ? // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
            series.name || series.seriesName || ''
          : (series.seriesName ?? '');
      const valueIndex = (series.encode?.value ?? series.encode?.y)?.[0] ?? 0;
      const value = isCandle
        ? ''
        : isPie
          ? `${series.percent ?? 0}%`
          : Array.isArray(series.value)
            ? series.value[valueIndex]
            : (series.value ?? '');

      html += '<div style="display: flex; align-items: center;">';
      html += this.getSeriesMarkerSvg(name);
      html += `<span style="margin-inline: 4px 8px">${echarts.format.encodeHTML(name)}</span>`;
      html += `<span style="margin-inline-start: auto">${echarts.format.encodeHTML(String(value))}</span>`;
      html += '</div>';
    }
    return html;
  }

  /**
   * Get the series marker svg by series name.
   */
  getSeriesMarkerSvg(seriesName: string): string {
    const seriesValue = this.actualOptions.series as CartesianChartSeries[];
    let sym;
    if (seriesValue) {
      sym = this.getSeriesMarker(seriesName);
      const symbol = this.shapePaths[sym as string];
      const seriesColor = this.getSeriesColorBySeriesName(seriesName);
      const color =
        typeof seriesColor === 'string' && CSS.supports('color', seriesColor)
          ? seriesColor
          : 'transparent';
      return `<svg width="12" height="12" xmlns="http://www.w3.org/2000/svg">
                  <path  d="${symbol}" fill="${echarts.format.encodeHTML(color)}"  />
            </svg>`;
    }
    return '';
  }

  /**
   * Get the series marker by series name.
   */
  getSeriesMarker(seriesName: string): string {
    const seriesValue = this.actualOptions.series as CartesianChartSeries[];
    if (seriesValue) {
      const seriesMarker = seriesValue.find(ser => ser.name === seriesName);
      if (seriesMarker && 'symbol' in seriesMarker) {
        return seriesMarker.symbol as string;
      }
    }
    return 'circle';
  }

  protected override afterChartInit(skipZoom?: boolean): void {
    super.afterChartInit(skipZoom);
    if (this.zoomMode()) {
      this.setZoomMode();
    }
  }

  protected override setZoomMode(): void {
    this.dispatchEChartAction({
      type: 'takeGlobalCursor',
      key: 'dataZoomSelect',
      dataZoomSelectActive: this.zoomMode()
    });
  }

  protected override getValidXAxis(): Set<number> {
    const validXAxis: Set<number> = new Set<number>();
    this.series()?.forEach(series => {
      if (series.visible !== false && series.xAxisIndex !== undefined) {
        validXAxis.add(series.xAxisIndex);
      }
    });
    return validXAxis;
  }

  protected override applyOptions(): void {
    this.actualOptions = {
      series: [],
      xAxis: this.xAxis(),
      grid: this.getGrid(),
      yAxis: this.yAxis(),
      toolbox: {
        showTitle: false,
        itemSize: 0,
        feature: {
          dataZoom: {
            filterMode: 'none',
            xAxisIndex: 'all',
            yAxisIndex: false,
            icon: {
              zoom: 'image://',
              back: 'image://'
            }
          }
        }
      },
      legend: [
        {
          data: []
        },
        {
          data: []
        }
      ],
      tooltip: {
        trigger: 'axis',
        confine: true
      }
    };
    const tooltipFormatter = this.tooltipFormatter();
    if (tooltipFormatter) {
      this.actualOptions.tooltip.formatter = tooltipFormatter;
    } else if (this.hasDifferentMarker()) {
      this.actualOptions.tooltip.formatter = this.formatTooltip.bind(this);
    }

    const yAxis = this.yAxis();
    const yAxisArray = Array.isArray(yAxis) ? yAxis : yAxis ? [yAxis] : [];
    const numRight = yAxisArray.reduce((acc, cur) => acc + (cur.position === 'right' ? 1 : 0), 0);
    const numLeft = yAxisArray.length - numRight;
    const legendLeftOptions = this.getThemeCustomValue(['legendLeft'], {});
    const legendRightOptions = this.getThemeCustomValue(['legendRight'], {});
    let leftUnitText: string | undefined;
    let rightUnitText: string | undefined;
    const legends = this.actualOptions.legend as LegendComponentOption[];
    if (numLeft && numRight) {
      echarts.util.merge(legends[0], legendLeftOptions, true);
      echarts.util.merge(legends[1], legendRightOptions, true);
    } else if (Array.isArray(this.yAxis()) && numLeft) {
      echarts.util.merge(legends[0], { left: legendLeftOptions.left }, true);
    } else if (numRight) {
      echarts.util.merge(legends[1], { right: legendRightOptions.right }, true);
    }

    const subChartGrids = this.subChartGrids();
    if (subChartGrids) {
      if (subChartGrids.length !== this.customLegend.length) {
        const diff = subChartGrids.length - this.customLegend.length;
        if (diff < 0) {
          this.customLegend.length = subChartGrids.length;
        } else {
          for (let i = 0; i < diff; i++) {
            // Add default custom legends for all grids
            const cl: CustomLegend = {
              customLegends: [
                { list: [], unit: '' },
                { list: [], unit: '' }
              ],
              legendAxis: 'both'
            };
            this.customLegend.push(cl);
          }
        }
      }
      const margin = 16;
      // calculate custom legend positions from top according to subcharts.
      for (let i = 0; i < subChartGrids.length; i++) {
        if (i === 0) {
          this.customLegend[i].top = 0;
        } else {
          const prevGrid = subChartGrids[i - 1];
          const subChartTop = (prevGrid.top as number) ?? 0;
          const subChartHeight = (prevGrid.height as number) ?? 0;
          this.customLegend[i].top = subChartTop + subChartHeight + margin;
        }
      }
    }

    const seriesValue = this.series();
    if (seriesValue) {
      const optionSeries = this.actualOptions.series as CartesianChartSeries[];
      seriesValue.forEach(series => {
        const s: any = Object.assign(
          {
            stack: this.stacked()
          },
          series
        );
        if (s.type === 'line' && s.area) {
          delete s.area;
          s.areaStyle = {};
        } else {
          s.areaStyle ??= null;
        }
        delete s.visible;

        if ('symbol' in series && !this.shapePaths[series.symbol as string]) {
          s.symbol = 'circle';
        }

        optionSeries.push(s);

        if (this.showLegend() && series.name) {
          let legendIndex = 0;
          const axis = yAxisArray[series.yAxisIndex ?? 0];
          if (axis?.position === 'right') {
            legendIndex = 1;
          }

          let customLegendProp: CustomLegendProps | undefined;
          if (this.showCustomLegend()) {
            // get left and right axis units from axis array
            if (axis && (axis.show === undefined || axis.show)) {
              if ((!leftUnitText || leftUnitText !== axis.name) && axis.position === 'left') {
                if (axis.name != null) {
                  // axis.name is the same property name which eChart uses to display axis title,
                  // hence in case of custom legends units were shown at two places i.e. at axis
                  // title as well as custom legend unit section. Thus changing the property name
                  // to customLegendUnit only in case custom legends are used.
                  axis.customLegendUnit = axis.name;
                }
                if (axis.customLegendUnit != null) {
                  leftUnitText = axis.customLegendUnit;
                }
              } else if (
                (!rightUnitText || rightUnitText !== axis.name) &&
                axis.position === 'right'
              ) {
                if (axis.name != null) {
                  // axis.name is the same property name which eChart uses to display axis title,
                  // hence in case of custom legends units were shown at two places i.e. at axis
                  // title as well as custom legend unit section. Thus changing the property name
                  // to customLegendUnit only in case custom legends are used.
                  axis.customLegendUnit = axis.name;
                }
                if (axis.customLegendUnit != null) {
                  rightUnitText = axis.customLegendUnit;
                }
              }
              delete axis.name;
            }

            const unitText = axis.position === 'right' ? rightUnitText : leftUnitText;
            customLegendProp = {
              displayName: s.displayName,
              tooltip: s.customLegendToolTip,
              unit: unitText
            };
          }
          // As we have only 1 xAxis per sub chart, xAxisIndex equals grid index.
          const seriesSymbol = 'symbol' in s ? (s.symbol as string) : 'circle';
          this.addLegendItem(
            series.name as string,
            series.visible,
            legendIndex,
            series.xAxisIndex,
            customLegendProp,
            seriesSymbol
          );
        }
      });
    }

    this.applyTitles();
    if (this.externalZoomSlider()) {
      this.extZoomSliderOptions.legend = this.actualOptions.legend;
    }
  }

  private hasDifferentMarker(): boolean {
    const seriesValue = this.series();
    return !!seriesValue?.some(series => 'symbol' in series && series.symbol !== 'circle');
  }

  private getGrid(): GridComponentOption | GridComponentOption[] {
    const subChartGrids = this.subChartGrids();
    if (subChartGrids) {
      subChartGrids.forEach(g => (g.containLabel = false));
      return subChartGrids as GridComponentOption[];
    }
    return {};
  }

  override refreshSeries(isLive: boolean = true, dzToSet?: DataZoomRange): void {
    const seriesValue = this.series();
    if (!seriesValue) {
      return;
    }
    const optionSeries = this.actualOptions.series as CartesianChartSeries[];
    seriesValue.forEach((series, i) => {
      optionSeries[i].data = series.data;
    });
    super.refreshSeries(isLive, dzToSet);
  }

  protected override hasData(): boolean {
    return this.series()?.some(s => s.visible !== false && s.data && s.data.length > 0) ?? false;
  }

  protected override handleSelectionChanged(event: any): void {
    if (event?.selected) {
      this.series()?.forEach(series => (series.visible = event.selected[series.name!] !== false));
    }
    super.handleSelectionChanged(event);
  }

  /**
   * Update single chart data entry.
   */
  addData(index: number, data: CartesianChartData): void {
    this.addDataInternal([{ index, data }]);
  }

  /**
   * Append charts data entries to the end of the series.
   */
  addDataMulti(series: SeriesUpdate<CartesianChartData>[]): void {
    this.addDataInternal(series);
  }
}
