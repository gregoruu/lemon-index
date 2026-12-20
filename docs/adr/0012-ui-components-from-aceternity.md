# 12. UI components from Aceternity

## Context
The fault groups needed a tooltip that follows the pointer and a card that opens
a group with its subgroups. The site's UI is designed with Aceternity UI.

## Decision
- Aceternity components are copied into `src/components/ui` through the
  `@aceternity` registry in `components.json`, like shadcn/ui. They are plain
  React on Tailwind and Motion, with `clsx` and `tailwind-merge` for class names.
- Copied code follows the repo rules: no comments, no `any`, unused parts removed.
- The Tooltip Card was rewritten to render into `document.body` with
  `position: fixed`, flip at the screen edges and stay inside the screen. The
  original placed it inside the row and pushed it off screen near the edges.
- Rows render on the server; only the tooltip and the card run in the browser.
- Charts stay Recharts (ADR 0010).

## Consequences
- Motion adds to the page's JavaScript.
- Copied components don't update themselves; changes are made here.
