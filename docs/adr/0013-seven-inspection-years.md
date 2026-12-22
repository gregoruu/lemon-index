# 13. Inspection years from 2019

## Context
In one or two inspection years a generation covers only a few ages, so more years are
needed. The inspection rules changed in mid-2018: 12.6-16.0% of inspections failed in
each month from January to June and 18.7-20.3% from July to December.

## Decision
- Every full inspection year from 2019 on is used.
- Fail rates differ from year to year, so a model is compared with cars of the same
  age in the same inspection year.

## Consequences
- The average car is different for each model, because it is weighted by the model's
  own ages and inspection years.
