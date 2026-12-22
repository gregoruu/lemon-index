# 7. Registration years instead of car age

## Context
Owners know when their car was first registered, not how old it is. A single
registration year of a rare model has too few inspections for a rate.

## Decision
- Charts and tables show first registration years, the newest on the left.
- Years with fewer than 100 results are joined with older ones, but never across
  generations.

## Consequences
- The line rises towards the older years mostly because those cars are older. Only the
  distance to the average car compares two years fairly, so it is always drawn.
