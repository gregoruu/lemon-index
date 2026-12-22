# 6. Model families and generations

## Context
The data spells one car in many ways, such as BMW "320D", "320D XDRIVE" and "318I". It
has no generation code, only the first registration year.

## Decision
- Rules in code group the spellings into a family, such as "3 Series". CSV files hold
  only the exceptions that the rules get wrong.
- `generations.csv` lists the start year of each generation, checked against Wikipedia.
  A car of a changeover year belongs to the newer generation.

## Consequences
- A new spelling usually needs no work, but new generations are added by hand.
- Some cars of a changeover year are counted in the wrong generation.
