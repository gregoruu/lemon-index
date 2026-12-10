# 4. Failure rates

## Context
The model page shows, per age band, how many cars of a model failed their
periodic inspection, next to the average for cars of that age. ADR 0003 stores
the counts per exact age and year. Small samples give misleading rates.

## Decision
- Rates pool the two latest imported years before the current year. The
  current year's file only covers the months so far.
- Ages are grouped into two-year bands: 4-5 up to 14-15, then 16+. Cars under
  four years old are not shown.
- A band is shown only when it has at least 100 vehicles, with a 95% Wilson
  score interval.
- The average for a band is the failure rate of all cars in that band.
- The database filters and sums per exact age; Java applies these rules.

## Consequences
- A model page costs three small queries (about 15 ms together locally). They
  read one snapshot, so an import that commits in between can't mix data.
- Make and model must match the stored uppercase strings. Names containing
  "/" can't be used in the URL until normalisation is added.
- From 1 January the previous year is pooled at once, although its file
  lacks December until it is imported again in full.
