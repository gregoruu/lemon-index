# 1. One backend and a separate site

## Context
The project is mostly data loading, statistics and a read-only API. Model pages
must be found by search engines, so they have to arrive as finished HTML.

## Decision
- One Spring Boot application does the import, the statistics and the API. Its
  packages are grouped by feature, so Spring Modulith can check their boundaries.
- A separate Next.js app renders the pages on the server and only presents data.
- Repositories use `JdbcClient` instead of Spring Data, because most queries are sums
  and batch inserts.

## Consequences
- There are two deployables, and the site can be replaced without touching the
  statistics.
- The site keeps the API's answers in memory for an hour, so newly imported data
  appears within an hour.
