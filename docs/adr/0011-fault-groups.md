# 11. Fault groups

## Context
The model page should say which parts make a model fail. The source has a separate
list, `rike.csv`, that links every fault to the official list of inspected parts.

## Decision
- Only major and dangerous faults count, not minor ones.
- Faults are grouped by the first two numbers of the official code, so the groups are
  the ones of the inspection itself and need no list of our own.
- A fault missing from `rike.csv` stops the import instead of being skipped.

## Consequences
- `rike.csv` has to be imported before the yearly files.
