# 21. Models of a make

## Context
A make page lists all models of one make and compares each with the average car.
`GET /api/models` has every make and no overall comparison, so the page would read
about 600 models to show 20 and would have to compute the comparison itself.

## Decision
- `GET /api/makes/{makeSlug}` returns the make's models with at least one age band:
  inspection results, the overall comparison of ADR 0009 and the rate and average
  of each age band.
- The lowest ratio comes first and equal ratios are ordered by slug. A model without
  an overall comparison comes last.
- A make without such a model answers 404.
- The make is named after its most common spelling, as a model is.
- `ModelListService` builds both lists with the same code. Only the make's own
  counts are read; the average car still needs the counts of all cars.

## Consequences
- The comparison of a model is the same on the make page and the model page.
- Two queries exist for all makes and again for one make, so that the one for a make
  can use the slug index.
- A model with few inspections can come first by chance. Its interval shows that.
