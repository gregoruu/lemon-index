# 1. One backend and a separate site

## Context
The project is mostly data loading, statistics and a read-only API. Model pages
must be found by search engines, so they have to arrive as finished HTML.

## Decision
- One Spring Boot application does the import, the statistics and the API. It is a
  modular monolith: one deployable, split into modules by package.
- A separate Next.js app renders the pages on the server. It only presents data:
  rules and statistics stay in the backend.

## Consequences
- There are two deployables, and the site can be replaced without touching the
  statistics.
