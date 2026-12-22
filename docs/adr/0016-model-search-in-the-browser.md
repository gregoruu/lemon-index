# 16. Model search in the browser

## Context
The home page needs a model search. About 600 model families have at least one
age band to show, and the list only changes when a new year is imported.

## Decision
- `GET /api/models` returns every family with at least one age band, most
  inspection results first, with its display names, slugs, inspection results and
  the failure rate and average of each age band.
- The home page reads the list on the server, rounds the rates to three decimals
  and gives it to the search box, which filters it in the browser on every key.
- The search ignores accents and capitals and matches the start of each word.
  Whole-word matches come first, then model-name matches before make-only ones.

## Consequences
- Typing makes no requests, and answers cannot arrive out of order.
- Each home page view reads the whole list (about 25 KB gzipped).
- A much longer list, for example every generation or engine, would need a search
  endpoint instead.
