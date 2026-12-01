/**
 * Copyright (c) Siemens 2016 - 2025
 * SPDX-License-Identifier: MIT
 */
import {
  ChangeDetectionStrategy,
  Component,
  provideZonelessChangeDetection,
  SimpleChange,
  viewChild
} from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { SiChartGaugeComponent } from './si-chart-gauge.component';

@Component({
  imports: [SiChartGaugeComponent],
  template: `<si-chart-gauge
    style="inline-size: 300px; block-size: 300px"
    [minValue]="minValue"
    [maxValue]="maxValue"
    [value]="value"
    [title]="title"
    [subTitle]="subTitle"
    [theme]="theme"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
class TestHostComponent {
  readonly chartGaugeComponent = viewChild.required(SiChartGaugeComponent);
  minValue!: number;
  maxValue!: number;
  value!: number;
  title?: string;
  subTitle?: string;
  theme?: unknown;
}

describe('SiChartGaugeComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [provideZonelessChangeDetection()]
    }).compileComponents();
  });

  const getOption = (component: SiChartGaugeComponent): any => component.chart.getOption() as any;

  const createChartWithTestData = (): any => {
    const fixture = TestBed.createComponent(TestHostComponent);
    const component = fixture.componentInstance;
    component.minValue = 0;
    component.maxValue = 50;
    component.value = 2;
    component.title = 'Chart title';
    component.subTitle = 'Chart subTitle';
    fixture.detectChanges();

    return { fixture, component };
  };

  it('should have a defined component', () => {
    const { component } = createChartWithTestData();
    expect(component).toBeDefined();
  });

  it('should have a defined ECharts chart', () => {
    const { component } = createChartWithTestData();
    expect(component.chartGaugeComponent().chart).toBeDefined();
  });

  it('should update the chart props', () => {
    const { fixture, component } = createChartWithTestData();
    component.title = 'Another chart title';
    component.subTitle = 'Another chart subTitle';
    component.minValue = 20;
    component.maxValue = 100;
    component.chartGaugeComponent().ngOnChanges({
      title: new SimpleChange(null, component.title, false),
      subTitle: new SimpleChange(null, component.subTitle, false)
    });
    fixture.detectChanges();

    const options = getOption(component.chartGaugeComponent());
    expect(options.title[0].text).toEqual('Another chart title');
    expect(options.title[0].subtext).toEqual('Another chart subTitle');
    expect(options.series[0].min).toEqual(20);
    expect(options.series[0].max).toEqual(100);
  });

  it('should set chart value', () => {
    const { component } = createChartWithTestData();
    component.chartGaugeComponent().setValue(5);
    expect(getOption(component.chartGaugeComponent()).series[2].data[0].value).toEqual(5);
  });

  it('should apply the new theme colors on theme switch', () => {
    let themeColors = { grey: '#111111', unit: '#222222', palette: ['#333333'] };
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.componentInstance.theme = {
      style: () => ({
        simpl: {
          colorPalettes: { default: themeColors.palette },
          gauge: { grey: themeColors.grey, unit: themeColors.unit }
        }
      })
    };
    fixture.detectChanges();
    const gauge = fixture.componentInstance.chartGaugeComponent();
    gauge.setValue(42);

    themeColors = { grey: '#444444', unit: '#555555', palette: ['#666666'] };
    window.dispatchEvent(new Event('theme-switch'));

    const series = getOption(gauge).series;
    expect(series[2].data[0].value).toBe(42);
    expect(series[1].axisLine.lineStyle.color).toEqual([[1, '#444444']]);
    expect(series[1].axisLabel.color).toBe('#555555');
    expect(series[2].axisLine.lineStyle.color).toEqual([
      [0.2, '#666666'],
      [0.8, '#666666'],
      [1, '#666666']
    ]);
  });
});
