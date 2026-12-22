# 18. Automatic import

## Context
Published files change, but neither the open-data API nor the file server says
reliably when.

## Decision
- The SHA-256 of each imported file is stored, so only new or changed files are
  imported.
- The API itself checks once a month, as the source is updated monthly. With several
  replicas, a table lock and the SHA-256 let only one import a file.
- Last year waits until its file has December.

## Consequences
- The API needs about 1 GB of heap for the import.
- An empty database stays empty until the 10th unless the import is run once.
- A migration that empties the counts must also empty `imported_file`.
