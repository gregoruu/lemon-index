# 9. One small server and a managed database

## Context
The site has few visitors and has to run for almost nothing, but the pages must open
at once and the monthly import must run without anyone starting it.

## Decision
- One Azure virtual machine runs the backend, the site and Caddy in Docker.
- The database is Azure Database for PostgreSQL, so its backups are not our work and
  the import does not take the server's memory for it.
- Azure Container Apps was rejected: scaled to zero it opens the first page slowly and
  misses the import, and always on it costs more.

## Consequences
- A deployment stops the site for as long as the backend takes to start.
- Losing the server loses no data.
- The database can be in another region when the server's region has no capacity.
  Each query is then slower, which the site's one-hour cache mostly hides.
- Going back to an older version means reverting the commit. Migrations are not undone.
- More visitors need a bigger machine, or a second one behind a load balancer.
