# 2. Import pipeline

## Context
Transpordiamet publishes one CSV file per year (~740k rows) and updates the
current year's file monthly. An import must be repeatable and must never leave
the database half-loaded.

## Decision
- Importing is a separate run mode of the backend: it loads one file and exits.
- The file is streamed with PostgreSQL COPY into a temporary staging table,
  then validated and converted in SQL.
- One transaction replaces all rows of that year in `inspection`;
  a failed import changes nothing.
- Only passenger cars (M1, M1G) are stored. Station and inspector columns are dropped.
- No Spring Batch: the job is one bulk load plus SQL, so chunking, restarts and
  job-state tables would add complexity without benefit.

## Consequences
- Re-importing a year is safe and gives the same result.
- Raw make and model strings are kept, so name normalisation can change later
  without re-importing.
