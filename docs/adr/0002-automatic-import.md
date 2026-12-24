# 2. Automatic import

## Context
The source publishes one CSV file per year (about 740,000 rows) and changes old files
without saying reliably when. The database must never be left half-loaded.

## Decision
- The API checks for new files once a month and compares their SHA-256 with the last
  import. A table lock lets only one replica import a file.
- One transaction replaces all rows of a year and counts its statistics.
- Spring Batch was rejected: one file in one transaction needs no chunks, restarts or
  job-state tables. Spring Data JDBC took 4 minutes per year instead of 5 seconds.

## Consequences
- The import of a year fits in 200 MB of heap, so the API can do it on a small server.
- A migration that empties the counts must also empty `imported_file`, or the files
  are not imported again.
