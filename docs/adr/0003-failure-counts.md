# 3. Failure counts

## Context
Counting about 400,000 vehicle-years on every request is too slow, and the data
changes only when a year is imported.

## Decision
- The statistics module counts a year in the transaction that imports it.
- The counting is done in Java, so the rules are plain code. One SQL query would be
  faster, but importing a real yearly file did not get measurably slower.
- Counts are stored per exact age. Age groups, the minimum sample and intervals are
  applied when the counts are read, so those rules can change without an import.

## Consequences
- The counts always match the imported inspections, and a failed count rolls back
  the import.
