# 14. Model families

## Context
The data spells one car in many ways, such as BMW "320D", "320D XDRIVE" and
"318I", or VW "PASSAT VARIANT", and each spelling had its own small page.

## Decision
- Rules group the raw make and model into a family: BMW series from the first
  digit, Mercedes classes from the leading letters, Lexus letters, and everywhere
  else engine, drive and body words dropped ("PASSAT VARIANT" is "PASSAT").
- `model-families.csv` holds the exceptions the rules get wrong. A name whose
  words are all dropped keeps its raw name and is logged at import.
- The counts store the family and its slug next to the raw names, and a page is
  addressed by the family slug: `/models/bmw/3-series`.
- Display names capitalise words of more than three letters ("3 Series", "CR-V");
  `model-names.csv` lists the few the rule gets wrong ("i30").

## Consequences
- Addresses change once more, before the site is public. Old ones answer 404.
- The V6 migration empties the counts, so every year needs a re-import.
