# 20. Registration years instead of car age

## Context
Owners know when their car was first registered, not how old it is, and the
oldest age band (16+) holds many years of a long-sold model. A single
registration year of a rare model has too few inspections for a rate.

## Decision
- The model response lists `registrationYears` next to `ageBands`: the results of
  every imported full year at the age of 4 or more, by first registration year.
- From the newest year back, a year with 100 results stands alone and a smaller
  one is joined with older years until there are 100. The years left over at the
  end join the last group. Years of two generations are never joined. A
  generation, or the years before the first one, with fewer than 100 results in
  total is left out.
- Joined years are one point in the middle of their years.
- The page shows an oldest group of more than ten years as "1983 and older", but
  only outside the listed generations; inside one it shows the real years.
- The newest year is on the left, so the line rises to the right as cars get
  older, like the tables and the generation tabs.
- The average car of a group is weighted by the model's own inspection years and
  ages, as in ADR 0013.
- A generation response lists only its own years, so its chart has its own axis.
- The comparison draws the same years of up to five cars on one axis.

## Consequences
- The line breaks at years without a result and at a generation left out.
- The line rises towards the older years mostly because those cars are older.
  Only the distance to the average car compares two years fairly.
- Cars whose years overlap are compared year by year. Cars without a common year
  can only be compared through their average cars, so those lines are drawn too.
- `ageBands` stay in the response for the overall comparison and the faults.
