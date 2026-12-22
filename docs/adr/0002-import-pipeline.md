# 2. Import pipeline

## Context
The source publishes one CSV file per year (about 740,000 rows). An import must be
repeatable and must never leave the database half-loaded.

## Decision
- One transaction replaces all rows of a year.
- Rows are inserted in JDBC batches. Spring Data JDBC needs a primary key and
  inserted one row at a time: about 4 minutes per year instead of 5 seconds.
- Spring Batch was rejected. The job reads one file in one transaction, so chunks,
  restarts and job-state tables would add complexity without benefit.

## Consequences
- Raw make and model names are kept, so the naming rules can change without
  importing the files again.
