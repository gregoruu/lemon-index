# 18. Automatic import

## Context
A person had to download the files. Published files change, but neither the
open-data API nor the file server says reliably when.

## Decision
- The import run mode without options gets the file addresses from the open-data
  API, imports what is new and exits, with a non-zero code after a failure.
- `imported_file` keeps the SHA-256 of each imported file, written in the import's
  transaction. A file with the same SHA-256 is not imported again.
- `rike.csv` comes first; if it fails, the run stops, because the counts need it.
  When it changes, every stored year is counted again.
- Last year and years never imported since 2019 (ADR 0013) are downloaded. A
  failed year does not stop the others; last year waits for a later run until
  its file has December.
- A scheduler outside the application starts the run, because with `@Scheduled`
  every API replica would start its own import.

## Consequences
- A correction to a file older than last year must be imported by hand.
- A migration that empties the counts must also empty `imported_file`.
