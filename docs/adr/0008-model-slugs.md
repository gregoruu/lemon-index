# 8. Model slugs

## Context
Model page addresses used the raw names: `/models/TOYOTA/COROLLA%20VERSO` needs
percent-encoding, and FORD "TRANSIT / TOURNEO" had no working address.

## Decision
- Pages and the API address a model by slugs: `/models/toyota/corolla-verso`.
  The failure counts store a make slug and a model slug next to the raw names.
- A slug drops accents, is lowercase, writes "+" as "plus" so KA+ stays apart
  from KA, turns every run of characters other than a-z and 0-9 into a hyphen
  and trims hyphens at both ends. A name like "-" gets an empty slug and no page.
- Spellings with the same slugs, such as "A5 COUPE" and "A5 COUPÉ", share one
  page. Their counts are summed, and the page shows the spelling with the most
  vehicles in the pooled years.

## Consequences
- Addresses change again when names are normalised, before the site is public.
  Old and uppercase addresses answer 404.
- The V3 migration empties the failure counts, so every year needs a re-import.
