# 15. Generations

## Context
Faults differ between generations of the same model (a BMW 3 Series E46 is not an
F30). The data has no chassis or generation code, only the first registration year
anywhere, which is `inspection_year - vehicle_age`.

## Decision
- `generations.csv` lists each generation of a model family with its code, start
  year (European sales start) and the English Wikipedia page it was checked against.
- A car belongs to the latest generation that started in or before its first
  registration year, so a changeover-year car goes to the newer one. A generation
  ends the year before the next one starts.
- `/api/models/{make}/{model}/{generation}` counts only the model's cars of those
  registration years; the average car of the same age is not filtered.
- The model page shows the generations as tabs below the chart, each its own page.

## Consequences
- Models without rows in the CSV have no generation tabs.
- New generations are added to the CSV by hand.
