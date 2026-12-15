---
description: A bar chart shows the differences or similarities between values across categories.
---

# Bar chart

Shows the differences or similarities between values. Bar chart data answers the
question of "_how many?_" in each category.

## Usage ---

Use it to perform a comparison of values across different subgroups of data.
From a bar chart, it can be seen which groups are highest or most common, and
how groups compare against each other.

### Basic variant

The basic bar chart shows numerical comparisons across categories. One axis of
the chart shows the specific categories being compared and the other axis is
numeric in nature.

![Basic bar chart](images/bar-chart-basic.png)

### Multi-set variant

This variation is used when two or more data series are plotted side-by-side and
grouped together under categories, all on the same axis.

![Multi-set bar chart](images/bar-chart-multiset.png)

### Stacked variant

The stacked bar chart is used to show how a category is divided. It helps to
understand what relationship each part has with the total amount.

![Stacked bar chart](images/bar-chart-stacked.png)

### Best practices

- Plot the bars against a zero-value baseline to accurately reflect the
  difference in the data.
- Use colors with purpose. Select accent colors to highlight meaningful changes.
- Bar charts can be vertical or horizontal. Horizontal bar charts work best when
  there are lots of different categories with long labels.
- Use common sense and adjust the width of the bars according to the amount of
  elements. The minimum bar width is `16px`.

## Design ---

![bar chart elements](images/bar-chart-elements.png)

> 1. Bars, 2. Y axis, 3.Legend, 4.Grid lines, 5. X axis

## Code ---

### Usage

??? info "Required Packages"

    - [echarts](https://www.npmjs.com/package/echarts)

```ts
import { SiChartCartesianComponent } from '@siemens/charts-ng/cartesian';

@Component({
  imports: [SiChartCartesianComponent, ...]
})
```

### Simple bar chart

<si-docs-component example="si-charts/cartesian/si-chart-bar" height="400"></si-docs-component>

### Stacked bar chart

The same component can also be used in a stacked configuration.

<si-docs-component example="si-charts/cartesian/si-chart-bar-stacked" height="400"></si-docs-component>

[[ api('SiChartCartesianComponent', package='@siemens/charts-ng', hide_implicitly_public=True) ]]

[[ api_types() ]]
