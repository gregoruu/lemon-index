# 18. Automatic import

## Context
A person had to download the files. Published files change, but neither the
open-data API nor the file server says reliably when.

## Decision
- The import takes the file addresses from the open-data API. `imported_file` keeps
  the SHA-256 of each file, so only new or changed files are imported.
- `rike.csv` comes first; when it changes, every stored year is counted again.
- Then come last year and every year since 2019 (ADR 0013) never imported. A failed
  year does not stop the others; last year waits until its file has December.
- The API starts it at 04:00 on the 10th of each month, as the source is updated
  monthly, and retries a failure hourly three times. With several replicas, the
  table lock and the SHA-256 let only one import a file.
- The `import` run mode does the same once and exits.

## Consequences
- The API needs about 1 GB of heap for the import.
- An empty database stays empty until the 10th unless the import is run once.
- A migration that empties the counts must also empty `imported_file`.
