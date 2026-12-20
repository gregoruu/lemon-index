# 11. Fault groups

## Context
The model page should say which parts make a model fail. Each inspection lists
its faults as `LEVEL:ID`, and `rike.csv` gives every fault id a `KOOD` from the
official list of inspected parts, versioned and linked to its parents by `VANEM_ID`.

## Decision
- `rike.csv` is imported into `fault` with its own import option, before the
  yearly files. An unknown fault id stops the count and rolls back the import.
- Only major (OV) and dangerous (EOV) faults count; minor (VO) ones are ignored.
- A fault's group is the first number of its own `KOOD`, its subgroup the first
  two ("4.7.1.2." is group 4, subgroup 4.7). Groups 0-8 count, others don't.
- `fault_count` counts the vehicle-years of ADR 0003 with such a fault per code.
- Each group and subgroup is compared over the shown bands like ADR 0009: O
  over E, with Byar's interval of O / E times the average share.

## Consequences
- Importing a yearly file takes about 20 instead of 14 seconds locally.
- Years imported before this change need a re-import after `rike.csv`.
