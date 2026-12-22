# 17. Controllers, services and repositories

## Context
Services read and wrote the database themselves, so the home page list and the
model page had their own copies of the same queries. The import must also run on a
schedule, not only from the command line.

## Decision
- A controller handles HTTP and calls services.
- A service holds the rules and the transaction and calls repositories.
- A repository holds the SQL of one table and is visible only inside its package.
  It uses `JdbcClient`, because most queries are sums and batch inserts.
- Packages stay grouped by feature (`inspection`, `statistics`, `api`), so Spring
  Modulith can still check the module boundaries.
- `ImportCommand` only starts the import services, as a scheduled job would.

## Consequences
- Each query exists once.
- A new way to start an import calls the same services.
