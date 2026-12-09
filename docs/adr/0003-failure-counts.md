# 3. Failure counts

## Context
The model page shows how many cars of a make, model and age failed their
periodic inspection. Counting about 400 000 vehicle-years on every request is
too slow, and the data changes only when a year is imported.

## Decision
- Statistics is a separate Spring Modulith module. The importer publishes
  `InspectionYearImported`, and the statistics module recounts that year in the
  same transaction.
- The inspection module hands over the year's periodic (KORRALINE) inspections,
  and the statistics module counts them in Java, so the rules are plain Java code.
  This replaces "statistics are computed in SQL" from ADR 0001.
- A vehicle-year is the year, vehicle id, make, model and first registration
  year. It failed if any of its periodic inspections that year ended in
  KORDUVALE, SOITMISEKS_KOLBMATU or KATKESTATUD.
- Counts are stored per exact age. Age bands, the minimum sample size and
  confidence intervals are applied when the counts are read.

## Consequences
- After an import, that year's counts match its inspections; a failed count
  rolls back the import. Years imported before this change need a re-import.
- The statistics module never reads the `inspection` table itself.
- Counting in Java is slower than one SQL query would be, but importing one real
  yearly file did not get measurably slower (about 13-14 seconds).
- Make and model are raw strings until normalisation is added.
