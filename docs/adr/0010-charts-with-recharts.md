# 10. Charts with Recharts

## Context
The model page draws each age band's failure rate as a line with a shaded 95%
interval next to the average car, with a tooltip per age band on hover and
from the keyboard. A hand-written SVG chart was rejected in favour of a
library that other React teams use.

## Decision
- Recharts 3 draws the chart in a small client component. It is the most
  downloaded React chart library, and shadcn/ui charts and Tremor build on it.
  It has a documented banded chart, keyboard tooltips by default and an MIT
  licence, and it takes its size from CSS.
- ApexCharts can render on the server but is free only below USD 2M revenue.
  Apache ECharts has no keyboard tooltips.
- Plain functions prepare the points, ticks and tooltip texts.

## Consequences
- The chart is drawn only after hydration, so it is not in the server HTML.
  Its height is reserved in CSS, and the numbers table carries the same
  content without JavaScript.
- Recharts brings Redux Toolkit and immer, and `react-is` must match React.
