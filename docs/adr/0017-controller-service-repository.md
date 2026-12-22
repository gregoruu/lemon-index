# 17. Controllers, services and repositories

## Context
Services read and wrote the database themselves, so two pages had their own copies of
the same queries.

## Decision
- Controllers call services, and services call repositories.
- Repositories use `JdbcClient` instead of Spring Data, because most queries are sums
  and batch inserts.
- Packages stay grouped by feature, not by layer, so Spring Modulith can check the
  module boundaries.

## Consequences
- A new way to start an import, such as a schedule, calls the same services.
