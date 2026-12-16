# 9. Comparing a model with the average car

## Context
The model page should say in plain words whether a model fails its periodic
inspection more or less often than other cars. Older cars fail more often and
models differ in age, so one rate per model can't be compared with one average.

## Decision
- A band is better than the average car of its age when its whole 95% interval
  is below the average, worse when above, otherwise (also touching) about average.
- The whole model is compared by indirect age standardisation over the shown
  bands: observed failures O over expected failures E, the sum of each band's
  cars times the band's average rate. Byar's approximation gives the 95%
  interval of O / E, compared with 1 by the same rule. It is left out when no
  band is shown or E is 0.

## Consequences
- The average includes the model's own cars and is treated as exact, so it leans
  towards very common models and the intervals are slightly too narrow.
- Byar's interval is close to the exact Poisson one, but not equal for small O.
