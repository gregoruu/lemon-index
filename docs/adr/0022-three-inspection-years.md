# 22. Three inspection years

## Context
With seven inspection years (ADR 0013) one registration year mixes the same cars
at very different ages: a car of 2016 at 4 and at 9 years. All cars of 2016
failed 3.5% of the time at 4 years and 8.8% at 9, so the rate did not say how
these cars do now. The latest year alone would leave too few results: 1053
registration years of single models have 100 of them, against 2452 in three years.

## Decision
- Every page uses the three latest imported full years before the current one.

## Consequences
- A registration year mixes at most three neighbouring ages.
- 478 models have enough results instead of 613, and intervals are wider.
- The years move on by themselves when a new full year is imported.
