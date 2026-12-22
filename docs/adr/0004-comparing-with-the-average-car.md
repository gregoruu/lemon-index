# 4. Comparing a model with the average car

## Context
Older cars fail more often and models differ in age, so one rate per model cannot be
compared with one average. Small samples give misleading rates.

## Decision
- A model is compared with all cars of the same age in the same inspection year,
  weighted like the model itself (indirect standardisation).
- A rate needs at least 100 inspection results and has a 95% interval. It is better or
  worse than average only when the whole interval is on one side.

## Consequences
- The average car is different for each model.
- The average includes the model's own cars and is treated as exact, so it leans
  towards very common models and the intervals are slightly too narrow.
