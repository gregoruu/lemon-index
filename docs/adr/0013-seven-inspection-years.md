# 13. Seven inspection years

## Context
A generation of a model is sold for a few years, so in two inspection years it
covers only one or two age bands. Each age band of a generation is inspected in a
different year, and fail rates and fault-group shares differ from year to year.
The rules changed in mid-2018: the periodic fail rate was 12.6-16.0% a month from
January to June and 18.7-20.3% from July to December, so the data starts in 2019.

## Decision
- Inspection years 2019-2025 are imported. A model page uses every imported year
  before the current one, instead of the two latest ones of ADR 0004.
- Each band and fault group is compared with the average car of the same
  inspection year and age: the expected count sums, over each year and age, the
  model's vehicles times the rate or share of all cars of that year and age.

## Consequences
- A page shows seven years of inspections; the response shape stays the same.
- Counts are already stored per year and age, so no re-import is needed.
