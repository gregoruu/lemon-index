# 9. Comparing a model with the average car

## Context
The model page should say in plain words whether a model fails its periodic
inspection more or less often than other cars. Older cars fail more often and
models differ in age, so one rate per model can't be compared with one average.

## Decision
- An age band is better than the average car of that age when its whole 95%
  interval is below the average, worse when it is above, otherwise about
  average. Touching the average counts as about average.
- The whole model is compared over the shown bands by indirect age
  standardisation, like a standardised mortality ratio: observed failures O
  divided by expected failures E, the sum of each band's cars times the
  band's average rate. Byar's approximation gives the 95% interval of O / E;
  the same rule as for a band compares it with 1.
- The API sends the comparison per band and the overall comparison, which is
  left out when no band is shown.

## Consequences
- The average includes the model's own cars, which pulls it towards the
  model, most for very common models. The average is treated as exact, so the
  intervals are slightly too narrow.
- Byar's interval matches the exact Poisson interval to about two decimals
  and needs no statistics library.
