# 1. Backend stack

## Context
lemon-index turns Transpordiamet's yearly vehicle-inspection CSV files
(~740k rows per year) into model-level reliability figures for a public website.
The work is mostly data loading, SQL aggregation and a read-only HTTP API.

## Decision
- All logic (import, name normalisation, statistics, API) lives in one
  Spring Boot 4 application on Java 25.
- PostgreSQL 17 stores the data; bulk loading uses COPY and statistics are
  computed in SQL.
- The backend is a modular monolith: one deployable, split into modules by package.
- Next.js is a separate app that only renders pages from the API.

## Consequences
- One backend to build, test and deploy; module boundaries are checked by tests.
- The frontend holds no business logic, so it can be replaced without touching statistics.
