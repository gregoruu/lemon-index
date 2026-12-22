# 16. Model search in the browser

## Context
The home page needs a search for makes, models and generations. About 600 model
families have an age band to show, and the list changes only with an import.

## Decision
- `GET /api/models` returns every such family, most inspection results first, with
  its names, slugs, results, generations and the rates of each age band.
- The home page rounds the rates on the server and gives the list to the search
  box, which filters it on every key. Makes are taken from the models.
- The search ignores accents and capitals and matches the start of each word.
- The order is makes, models with every word typed in full, generations with the
  full code, then other models and generation codes that are only partly typed.
- The comparison uses the same model search without makes and generations.

## Consequences
- Typing makes no requests, and answers cannot arrive out of order.
- Each home page view carries the whole list (about 30 KB gzipped).
