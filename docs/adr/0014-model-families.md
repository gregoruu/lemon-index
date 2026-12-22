# 14. Model families

## Context
The data spells one car in many ways, such as BMW "320D", "320D XDRIVE" and "318I",
and each spelling had its own small page.

## Decision
- Rules in code group the spellings into a family, such as "3 Series". CSV files hold
  only the exceptions that the rules get wrong.
- The counts store the family next to the raw names, and pages are addressed by it.

## Consequences
- A new spelling usually needs no work. A name that the rules cannot group keeps its
  raw name and is logged at import.
