# 15. Generations

## Context
Generations of one model differ, but the data has no generation code, only the first
registration year.

## Decision
- `generations.csv` lists the start year of each generation by European sales start,
  with the Wikipedia page it was checked against.
- A car of a changeover year belongs to the newer generation.

## Consequences
- Some cars of a changeover year are counted in the wrong generation.
- New generations are added by hand.
