# 2. Import pipeline

## Context
Transpordiamet publishes one CSV file per year (~740k rows) and updates the
current year's file monthly. An import must be repeatable and must never leave
the database half-loaded.

## Decision
- Importing is a separate run mode of the backend: it loads one file and exits.
- The file is read with Jackson CSV into `Inspection` records; a wrong header,
  a wrong number of values or a row without a month fails the import.
- Passenger cars are inserted in JDBC batches. Spring Data JDBC was rejected: it
  needs a primary key and inserted one row at a time (about 4 minutes per year
  instead of 5 seconds).
- One transaction replaces all rows of that year in `inspection`;
  a failed import changes nothing.
- Only passenger cars (M1, M1G) are stored. Station and inspector columns are dropped.
- No Spring Batch: the job reads one file in one transaction, so chunking, restarts
  and job-state tables would add complexity without benefit.

## Consequences
- Re-importing a year is safe and gives the same result.
- Raw make and model strings are kept, so name normalisation can change later
  without re-importing.
