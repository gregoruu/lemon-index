# 10. Charts with Recharts

## Context
The model page draws each age band's failure rate as a line with a shaded 95%
interval next to the average car, with a tooltip per age band on hover and from
the keyboard. A hand-written SVG chart was rejected in favour of a common library.

## Decision
- Recharts 3 draws the chart in a small client component. It is the most
  downloaded React chart library, shadcn/ui charts build on it, and it has a
  banded chart, keyboard tooltips, an MIT licence and sizing from CSS.
- ApexCharts renders on the server but is free only below USD 2M revenue.
  Apache ECharts has no keyboard tooltips.
- Plain functions prepare the points, ticks and texts.

## Consequences
- The chart is drawn only after hydration. Its height is reserved in CSS, and
  the numbers table carries the same content without JavaScript.
- Recharts brings Redux Toolkit and immer, and `react-is` must match React.
