# 10. Charts with Recharts

## Context
The charts need lines, shaded intervals and tooltips that also work from the
keyboard.

## Decision
- Recharts has all of these, an MIT licence and sizing from CSS.
- A hand-written SVG chart was rejected in favour of a common library.
- ApexCharts is free only below USD 2M revenue. Apache ECharts has no keyboard
  tooltips.

## Consequences
- The chart is drawn only after hydration. The numbers table carries the same
  content without JavaScript.
- `react-is` must match the React version.
