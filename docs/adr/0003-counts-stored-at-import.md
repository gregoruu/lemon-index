# 3. Counts stored at import

## Context
Counting hundreds of thousands of cars on every request is too slow, and the data
changes only when a year is imported.

## Decision
- The failures are counted at import, per model, inspection year and exact age. The
  fault totals of all models are stored too: every model page compares with them.
- The counting is done in Java, so the rules are plain code. One SQL query would be
  faster, but importing a real yearly file did not get measurably slower.
- The minimum sample, intervals and grouping are applied when the counts are read.

## Consequences
- Those rules can change without a new import, but the definition of a failure cannot.
