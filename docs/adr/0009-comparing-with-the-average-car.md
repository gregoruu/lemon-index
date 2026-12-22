# 9. Comparing a model with the average car

## Context
Older cars fail more often and models differ in age, so one rate per model cannot be
compared with one average. Small samples give misleading rates.

## Decision
- A rate needs at least 100 inspection results and has a 95% Wilson interval. It is
  better or worse than average only when the whole interval is on one side.
- A whole model is compared by indirect age standardisation: observed failures over
  the failures expected at the average rate of each age, with Byar's interval.

## Consequences
- The average includes the model's own cars and is treated as exact, so it leans
  towards very common models and the intervals are slightly too narrow.
- Byar's interval is close to the exact Poisson one, but not equal for few failures.
